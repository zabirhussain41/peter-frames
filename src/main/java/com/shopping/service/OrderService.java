package com.shopping.service;

import com.shopping.dto.CheckoutResponse;
import com.shopping.dto.OrderResponse;
import com.shopping.dto.PaymentVerificationRequest;
import com.shopping.model.*;
import com.shopping.repository.*;
import org.json.JSONObject;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.*;

@Service
public class OrderService {

    private static final Map<Order.OrderStatus, Set<Order.OrderStatus>> TRANSITIONS = Map.of(
            Order.OrderStatus.PENDING, Set.of(Order.OrderStatus.CONFIRMED, Order.OrderStatus.CANCELLED),
            Order.OrderStatus.CONFIRMED, Set.of(Order.OrderStatus.SHIPPED, Order.OrderStatus.CANCELLED),
            Order.OrderStatus.SHIPPED, Set.of(Order.OrderStatus.DELIVERED, Order.OrderStatus.CANCELLED),
            Order.OrderStatus.DELIVERED, Set.of(),
            Order.OrderStatus.CANCELLED, Set.of()
    );

    private final CartRepository cartRepo;
    private final CartItemRepository cartItemRepo;
    private final OrderRepository orderRepo;
    private final ProductRepository productRepo;
    private final AddressRepository addressRepository;
    private final UserRepository userRepository;
    private final PaymentService paymentService;

    public OrderService(
            CartRepository cartRepo,
            CartItemRepository cartItemRepo,
            OrderRepository orderRepo,
            ProductRepository productRepo,
            AddressRepository addressRepository,
            UserRepository userRepository,
            PaymentService paymentService) {
        this.cartRepo = cartRepo;
        this.cartItemRepo = cartItemRepo;
        this.orderRepo = orderRepo;
        this.productRepo = productRepo;
        this.addressRepository = addressRepository;
        this.userRepository = userRepository;
        this.paymentService = paymentService;
    }

    @Transactional
    public Order placeOrder(Integer userId, String paymentMethod, Integer addressId) {
        String method = paymentMethod != null ? paymentMethod.trim().toUpperCase() : "COD";

        if ("RAZORPAY".equals(method)) {
            throw new RuntimeException("Use /api/orders/checkout for Razorpay payments");
        }

        Order order = buildOrderFromCart(userId, "COD", addressId);
        order.setPaymentStatus(Order.PaymentStatus.PENDING);

        reduceStock(order);
        Order saved = orderRepo.save(order);
        clearCart(userId);

        return saved;
    }

    @Transactional
    public CheckoutResponse createRazorpayCheckout(Integer userId, Integer addressId) {
        Order order = buildOrderFromCart(userId, "RAZORPAY", addressId);
        order.setPaymentStatus(Order.PaymentStatus.PENDING);

        Order saved = orderRepo.save(order);

        JSONObject razorpayOrder = paymentService.createRazorpayOrder(
                saved.getTotalAmount(),
                "peter_store_order_" + saved.getId()
        );

        String razorpayOrderId = razorpayOrder.getString("id");
        saved.setRazorpayOrderId(razorpayOrderId);
        saved.setUpdatedAt(LocalDateTime.now());
        orderRepo.save(saved);

        long amount = razorpayOrder.getLong("amount");
        String currency = razorpayOrder.getString("currency");

        return new CheckoutResponse(
                saved.getId(),
                razorpayOrderId,
                amount,
                currency,
                paymentService.getKeyId(),
                saved.getTotalAmount()
        );
    }

    @Transactional
    public Order verifyRazorpayPayment(Integer userId, PaymentVerificationRequest req) {
        Order order = orderRepo.findById(req.orderId())
                .orElseThrow(() -> new RuntimeException("Order not found"));

        if (!userId.equals(order.getUserId())) {
            throw new RuntimeException("Order not found");
        }

        if (!"RAZORPAY".equalsIgnoreCase(order.getPaymentMethod())) {
            throw new RuntimeException("Order is not a Razorpay order");
        }

        if (!Objects.equals(order.getRazorpayOrderId(), req.razorpayOrderId())) {
            throw new RuntimeException("Razorpay order mismatch");
        }

        if (order.getPaymentStatus() == Order.PaymentStatus.PAID) {
            return order;
        }

        boolean valid = paymentService.verifySignature(
                req.razorpayOrderId(),
                req.razorpayPaymentId(),
                req.razorpaySignature()
        );

        if (!valid) {
            order.setPaymentStatus(Order.PaymentStatus.FAILED);
            order.setUpdatedAt(LocalDateTime.now());
            orderRepo.save(order);
            throw new RuntimeException("Payment verification failed");
        }

        reduceStock(order);

        order.setPaymentStatus(Order.PaymentStatus.PAID);
        order.setStatus(Order.OrderStatus.CONFIRMED);
        order.setRazorpayPaymentId(req.razorpayPaymentId());
        order.setRazorpaySignature(req.razorpaySignature());
        order.setUpdatedAt(LocalDateTime.now());

        Order saved = orderRepo.save(order);
        clearCart(userId);

        return saved;
    }

    private Order buildOrderFromCart(Integer userId, String paymentMethod, Integer addressId) {
        Cart cart = cartRepo.findByUserId(userId)
                .orElseThrow(() -> new RuntimeException("Cart not found"));

        List<CartItem> cartItems = cartItemRepo.findByCartId(cart.getId());

        if (cartItems.isEmpty()) {
            throw new RuntimeException("Cart is empty");
        }

        for (CartItem cartItem : cartItems) {
            if (cartItem.getProduct().getStock() < cartItem.getQuantity()) {
                throw new RuntimeException("Not enough stock for: " + cartItem.getProduct().getName());
            }
        }

        Order order = new Order();
        order.setUserId(userId);
        order.setPaymentMethod(paymentMethod);
        order.setStatus(Order.OrderStatus.PENDING);

        if (addressId != null) {
            Address address = addressRepository.findByIdAndUserId(addressId, userId)
                    .orElseThrow(() -> new RuntimeException("Address not found"));
            order.setShippingAddress(ShippingAddress.from(address));
        }

        BigDecimal total = BigDecimal.ZERO;
        List<OrderItem> orderItems = new ArrayList<>();

        for (CartItem cartItem : cartItems) {
            Product product = cartItem.getProduct();

            total = total.add(product.getPrice().multiply(BigDecimal.valueOf(cartItem.getQuantity())));

            OrderItem orderItem = new OrderItem();
            orderItem.setOrder(order);
            orderItem.setProduct(product);
            orderItem.setQuantity(cartItem.getQuantity());
            orderItem.setPrice(product.getPrice());

            orderItems.add(orderItem);
        }

        order.setTotalAmount(total);
        order.setItems(orderItems);

        return order;
    }

    private void reduceStock(Order order) {
        if (order.getItems() == null) return;

        for (OrderItem item : order.getItems()) {
            Product product = productRepo.findById(item.getProduct().getId())
                    .orElseThrow(() -> new RuntimeException("Product not found"));

            if (product.getStock() < item.getQuantity()) {
                throw new RuntimeException("Not enough stock for: " + product.getName());
            }

            product.setStock(product.getStock() - item.getQuantity());
            productRepo.save(product);
        }
    }

    private void clearCart(Integer userId) {
        cartRepo.findByUserId(userId).ifPresent(cart -> cartItemRepo.deleteByCartId(cart.getId()));
    }

    @Transactional(readOnly = true)
    public List<OrderResponse> getMyOrders(Integer userId) {
        return orderRepo.findByUserIdOrderByCreatedAtDesc(userId).stream()
                .map(OrderResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public OrderResponse getMyOrder(Integer userId, Integer orderId) {
        Order order = orderRepo.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Order not found"));

        if (!userId.equals(order.getUserId())) {
            throw new RuntimeException("Order not found");
        }

        return OrderResponse.from(order);
    }

    @Transactional
    public Order updateStatus(Integer orderId, String status) {
        Order order = orderRepo.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Order not found"));

        Order.OrderStatus target;

        try {
            target = Order.OrderStatus.valueOf(status.trim().toUpperCase());
        } catch (IllegalArgumentException e) {
            throw new RuntimeException("Invalid order status: " + status);
        }

        Set<Order.OrderStatus> allowed = TRANSITIONS.getOrDefault(order.getStatus(), Set.of());

        if (!allowed.contains(target)) {
            throw new RuntimeException("Cannot transition order from " + order.getStatus() + " to " + target);
        }

        order.setStatus(target);
        order.setUpdatedAt(LocalDateTime.now());

        return orderRepo.save(order);
    }

    @Transactional(readOnly = true)
    public Page<Order> adminList(
            Order.OrderStatus status,
            LocalDateTime from,
            LocalDateTime to,
            String search,
            Pageable pageable) {

        List<Integer> userIds = null;
        Integer orderId = null;

        if (search != null && !search.isBlank()) {
            String q = search.trim();

            if (q.matches("\\d+")) {
                orderId = Integer.valueOf(q);
            }

            userIds = userRepository.searchCustomers(q, Pageable.unpaged())
                    .map(User::getId)
                    .getContent();

            if (userIds.isEmpty()) {
                userIds = null;
            }
        }

        return orderRepo.searchAdmin(status, from, to, orderId, userIds, pageable);
    }

    @Transactional(readOnly = true)
    public Order adminGet(Integer orderId) {
        return orderRepo.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Order not found"));
    }

    public Map<String, Long> statusCounts() {
        Map<String, Long> counts = new LinkedHashMap<>();

        for (Order.OrderStatus status : Order.OrderStatus.values()) {
            counts.put(status.name(), orderRepo.countByStatus(status));
        }

        return counts;
    }
}
