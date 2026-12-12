import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { authService } from '../services/authService'
import { addressService } from '../services/addressService'
import { cartService } from '../services/cartService'
import { orderService } from '../services/orderService'
import { productService } from '../services/catalogService'
import { AuthProvider } from '../context/AuthContext'
import { StoreProvider, useStore } from '../store/StoreProvider'
import { PRODUCTS } from '../data/products'
import AuthModal from '../components/overlays/AuthModal'
import CartDrawer from '../components/overlays/CartDrawer'
import CheckoutModal from '../components/overlays/CheckoutModal'

vi.mock('../services/authService', () => ({
  authService: {
    login: vi.fn(),
    register: vi.fn(),
    me: vi.fn(),
  },
}))

vi.mock('../services/addressService', () => ({
  addressService: {
    list: vi.fn(),
    create: vi.fn(),
  },
}))

vi.mock('../services/cartService', () => ({
  cartService: {
    get: vi.fn(),
    add: vi.fn(),
    remove: vi.fn(),
  },
}))

vi.mock('../services/orderService', () => ({
  orderService: {
    place: vi.fn(),
    checkout: vi.fn(),
    verify: vi.fn(),
  },
}))

vi.mock('../services/catalogService', () => ({
  productService: {
    list: vi.fn(),
  },
}))

function StoreActions() {
  const { addToCart, setOverlay } = useStore()
  return (
    <>
      <button onClick={() => addToCart(PRODUCTS[0])}>Add sample frame</button>
      <button onClick={() => setOverlay('account')}>Open account</button>
      <button onClick={() => setOverlay('cart')}>Open bag</button>
    </>
  )
}

function renderStore() {
  return render(
    <AuthProvider>
      <StoreProvider>
        <StoreActions />
        <AuthModal />
        <CartDrawer />
        <CheckoutModal />
      </StoreProvider>
    </AuthProvider>
  )
}

describe('Peter Frames checkout', () => {
  beforeEach(() => {
    sessionStorage.clear()
    localStorage.clear()
    vi.clearAllMocks()
    authService.login.mockResolvedValue({
      data: { token: 'jwt-token', id: 7, username: 'alice', email: 'alice@example.com', role: 'USER' },
    })
    addressService.list.mockResolvedValue({ data: [] })
    addressService.create.mockResolvedValue({ data: { id: 22 } })
    productService.list.mockResolvedValue({
      data: { content: [{ id: 12, name: PRODUCTS[0].name, price: PRODUCTS[0].price }] },
    })
    cartService.get.mockResolvedValue({ data: [] })
    cartService.add.mockResolvedValue({ data: { message: 'Added to cart' } })
    orderService.place.mockResolvedValue({ data: { orderId: 77 } })
    orderService.checkout.mockResolvedValue({
      data: {
        orderId: 78,
        razorpayOrderId: 'order_razorpay_78',
        amount: 249900,
        currency: 'INR',
        razorpayKeyId: 'rzp_test_public',
      },
    })
    orderService.verify.mockResolvedValue({ data: { paymentStatus: 'PAID' } })
  })

  it('creates a server-backed COD order from the signed-in customer bag', async () => {
    const user = userEvent.setup()
    renderStore()

    await user.click(screen.getByRole('button', { name: 'Open account' }))
    await user.type(screen.getByLabelText('Username'), 'alice')
    await user.type(screen.getByLabelText('Password'), 'secure-password')
    await user.click(screen.getAllByRole('button', { name: 'Sign in' }).at(-1))
    await waitFor(() => expect(sessionStorage.getItem('ecom_token')).toBe('jwt-token'))

    await user.click(screen.getByRole('button', { name: 'Add sample frame' }))
    await user.click(screen.getByRole('button', { name: 'Open bag' }))
    await user.click(screen.getByRole('button', { name: /Checkout/ }))

    await user.type(await screen.findByLabelText('Full name'), 'Alice Customer')
    await user.type(screen.getByLabelText('Phone'), '9876543210')
    await user.type(screen.getByLabelText('Address'), '12 Market Road')
    await user.type(screen.getByLabelText('City'), 'Mumbai')
    await user.type(screen.getByLabelText('State'), 'Maharashtra')
    await user.type(screen.getByLabelText('Pincode'), '400001')
    await user.click(screen.getByRole('button', { name: /Cash on delivery/ }))
    await user.click(screen.getByRole('button', { name: /Place order/ }))

    await waitFor(() => expect(orderService.place).toHaveBeenCalledWith('COD', 22))
    expect(cartService.add).toHaveBeenCalledWith(12, 1)
    expect(await screen.findByText('Your order #77 has been placed.')).toBeInTheDocument()
  }, 15000)

  it('creates a Razorpay order and confirms it only after backend verification', async () => {
    const user = userEvent.setup()
    const open = vi.fn()
    window.Razorpay = vi.fn(function RazorpayMock(options) {
      return {
      open: () => {
        open()
        options.handler({
          razorpay_order_id: 'order_razorpay_78',
          razorpay_payment_id: 'pay_78',
          razorpay_signature: 'signature_78',
        })
      },
      on: vi.fn(),
      }
    })
    renderStore()

    await user.click(screen.getByRole('button', { name: 'Open account' }))
    await user.type(screen.getByLabelText('Username'), 'alice')
    await user.type(screen.getByLabelText('Password'), 'secure-password')
    await user.click(screen.getAllByRole('button', { name: 'Sign in' }).at(-1))
    await waitFor(() => expect(sessionStorage.getItem('ecom_token')).toBe('jwt-token'))

    await user.click(screen.getByRole('button', { name: 'Add sample frame' }))
    await user.click(screen.getByRole('button', { name: 'Open bag' }))
    await user.click(screen.getByRole('button', { name: /Checkout/ }))
    await user.type(await screen.findByLabelText('Full name'), 'Alice Customer')
    await user.type(screen.getByLabelText('Phone'), '9876543210')
    await user.type(screen.getByLabelText('Address'), '12 Market Road')
    await user.type(screen.getByLabelText('City'), 'Mumbai')
    await user.type(screen.getByLabelText('State'), 'Maharashtra')
    await user.type(screen.getByLabelText('Pincode'), '400001')
    await user.click(screen.getByRole('button', { name: /Pay securely/ }))

    await waitFor(() => expect(orderService.checkout).toHaveBeenCalledWith(22))
    await waitFor(() => expect(orderService.verify).toHaveBeenCalledWith({
      orderId: 78,
      razorpayOrderId: 'order_razorpay_78',
      razorpayPaymentId: 'pay_78',
      razorpaySignature: 'signature_78',
    }))
    expect(open).toHaveBeenCalledOnce()
    expect(await screen.findByText('Your order #78 has been placed.')).toBeInTheDocument()
  }, 15000)
})
