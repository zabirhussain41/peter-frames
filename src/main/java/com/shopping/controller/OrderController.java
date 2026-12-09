package com.shopping.controller;

import com.shopping.dto.CheckoutRequest;
import com.shopping.dto.OrderResponse;
import com.shopping.dto.PaymentVerificationRequest;
import com.shopping.model.Order;
import com.shopping.repository.UserRepository;
import com.shopping.service.OrderService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/orders")
public class OrderController {

    private final OrderService orderService;
    private final UserRepository userRepository;

    public OrderController(OrderService orderService, UserRepository userRepository) {
        this.orderService = orderService;
        this.userRepository = userRepository;
    }

    private Integer getUserId(UserDetails userDetails) {
        return userRepository.findByUsername(userDetails.getUsername())
                .orElseThrow()
                .getId();
    }

    @PostMapping("/place")
    public ResponseEntity<?> placeOrder(
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestParam(defaultValue = "COD") String paymentMethod,
            @RequestParam(required = false) Integer addressId) {
        try {
            Order order = orderService.placeOrder(getUserId(userDetails), paymentMethod, addressId);

            return ResponseEntity.ok(Map.of(
                    "message", "Order placed successfully",
                    "orderId", order.getId(),
                    "total", order.getTotalAmount(),
                    "status", order.getStatus().name(),
                    "paymentStatus", order.getPaymentStatus().name()
            ));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PostMapping("/checkout")
    public ResponseEntity<?> checkout(
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestBody CheckoutRequest request) {
        try {
            return ResponseEntity.ok(orderService.createRazorpayCheckout(
                    getUserId(userDetails),
                    request.addressId()
            ));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PostMapping("/verify")
    public ResponseEntity<?> verifyPayment(
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestBody PaymentVerificationRequest request) {
        try {
            Order order = orderService.verifyRazorpayPayment(getUserId(userDetails), request);

            return ResponseEntity.ok(Map.of(
                    "message", "Payment verified successfully",
                    "orderId", order.getId(),
                    "paymentStatus", order.getPaymentStatus().name(),
                    "status", order.getStatus().name()
            ));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @GetMapping("/my")
    public List<OrderResponse> myOrders(@AuthenticationPrincipal UserDetails userDetails) {
        return orderService.getMyOrders(getUserId(userDetails));
    }

    @GetMapping("/{id}")
    public OrderResponse orderDetail(
            @AuthenticationPrincipal UserDetails userDetails,
            @PathVariable Integer id) {
        return orderService.getMyOrder(getUserId(userDetails), id);
    }

    @PutMapping("/{id}/status")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> updateStatus(
            @PathVariable Integer id,
            @RequestParam String status) {
        return ResponseEntity.ok(orderService.updateStatus(id, status));
    }
}
