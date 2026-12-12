import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { addressService } from '../../services/addressService.js'
import { cartService } from '../../services/cartService.js'
import { productService } from '../../services/catalogService.js'
import { orderService } from '../../services/orderService.js'
import { useAuth } from '../../context/AuthContext.jsx'
import { money } from '../../data/products.js'
import { useStore } from '../../store/StoreProvider.jsx'
import Icon from '../Icon.jsx'

const METHODS = [
  ['RAZORPAY', 'Pay online', 'UPI, cards or net banking via Razorpay'],
  ['COD', 'Cash on delivery', 'Pay when your order arrives'],
]

function getErrorMessage(error) {
  return error?.message || 'Checkout failed. Please try again.'
}

export default function CheckoutModal() {
  const { overlay, closeAll, cart, subtotal, savings, clearCart, setOverlay, requestCheckout } = useStore()
  const { user } = useAuth()
  const [method, setMethod] = useState('RAZORPAY')
  const [done, setDone] = useState(false)
  const [placing, setPlacing] = useState(false)
  const [error, setError] = useState('')
  const [orderId, setOrderId] = useState(null)
  const [addresses, setAddresses] = useState([])
  const [selectedAddressId, setSelectedAddressId] = useState('')
  const [loadingAddresses, setLoadingAddresses] = useState(false)

  useEffect(() => {
    if (overlay !== 'checkout') return
    setDone(false)
    setError('')
    setOrderId(null)
  }, [overlay])

  useEffect(() => {
    if (overlay !== 'checkout' || !user) return
    let cancelled = false
    setLoadingAddresses(true)
    addressService.list()
      .then(({ data }) => {
        if (cancelled) return
        const saved = Array.isArray(data) ? data : []
        setAddresses(saved)
        const preferred = saved.find((address) => address.defaultAddress) || saved[0]
        setSelectedAddressId(preferred ? String(preferred.id) : '')
      })
      .catch((requestError) => {
        if (!cancelled) setError(`Could not load saved addresses: ${getErrorMessage(requestError)}`)
      })
      .finally(() => {
        if (!cancelled) setLoadingAddresses(false)
      })
    return () => { cancelled = true }
  }, [overlay, user])

  const syncCartToBackend = async () => {
    const { data } = await productService.list({ page: 0, size: 100 })
    const liveProducts = data?.content || []
    const resolved = cart.map((item) => {
      const product = liveProducts.find((candidate) =>
        candidate.name?.trim().toLowerCase() === item.name.trim().toLowerCase()
      )
      if (!product) {
        throw new Error(`${item.name} is not in the live product catalog yet. Please contact the store before ordering.`)
      }
      if (Number(product.price) !== Number(item.price)) {
        throw new Error(`${item.name}'s live price has changed. Please refresh the page before ordering.`)
      }
      return { productId: product.id, quantity: item.quantity }
    })

    const existing = await cartService.get()
    for (const item of existing.data || []) {
      await cartService.remove(item.id)
    }
    for (const item of resolved) {
      await cartService.add(item.productId, item.quantity)
    }
  }

  const resolveAddressId = async (formData) => {
    if (selectedAddressId) return Number(selectedAddressId)

    const fullName = String(formData.get('fullName') || '').trim()
    const phone = String(formData.get('phone') || '').trim()
    const addressLine1 = String(formData.get('addressLine1') || '').trim()
    const addressLine2 = String(formData.get('addressLine2') || '').trim()
    const city = String(formData.get('city') || '').trim()
    const state = String(formData.get('state') || '').trim()
    const postalCode = String(formData.get('postalCode') || '').trim()

    if (!fullName || !phone || !addressLine1 || !city || !state || !postalCode) {
      throw new Error('Complete the required delivery address fields.')
    }

    const { data } = await addressService.create({
      label: 'Delivery',
      fullName,
      phone,
      addressLine1,
      addressLine2,
      city,
      state,
      postalCode,
      country: 'India',
      defaultAddress: addresses.length === 0,
    })
    setAddresses((current) => [...current, data])
    setSelectedAddressId(String(data.id))
    return data.id
  }

  const finishOrder = (id) => {
    setOrderId(id)
    setDone(true)
    clearCart()
  }

  const payWithRazorpay = async (addressId) => {
    if (!window.Razorpay) {
      throw new Error('Razorpay checkout did not load. Refresh the page and try again.')
    }

    const { data } = await orderService.checkout(addressId)
    if (!data.razorpayKeyId || !data.razorpayOrderId || !data.amount) {
      throw new Error('The server did not return a valid Razorpay order.')
    }

    const checkout = new window.Razorpay({
      key: data.razorpayKeyId,
      amount: data.amount,
      currency: data.currency,
      name: 'Peter Frames',
      description: `Order #${data.orderId}`,
      order_id: data.razorpayOrderId,
      prefill: {
        name: user.fullName || '',
        email: user.email || '',
      },
      theme: { color: '#ff6339' },
      handler: async (response) => {
        try {
          await orderService.verify({
            orderId: data.orderId,
            razorpayOrderId: response.razorpay_order_id,
            razorpayPaymentId: response.razorpay_payment_id,
            razorpaySignature: response.razorpay_signature,
          })
          finishOrder(data.orderId)
        } catch (verificationError) {
          setError(`Payment could not be verified: ${getErrorMessage(verificationError)}`)
        } finally {
          setPlacing(false)
        }
      },
      modal: {
        ondismiss: () => setPlacing(false),
      },
    })
    checkout.on('payment.failed', (response) => {
      setError(response.error?.description || 'Razorpay could not complete the payment.')
      setPlacing(false)
    })
    checkout.open()
  }

  const submit = async (event) => {
    event.preventDefault()
    if (!user) {
      requestCheckout()
      return
    }
    if (!cart.length) {
      setError('Your bag is empty.')
      return
    }

    setError('')
    setPlacing(true)
    let waitingForPayment = false
    const formData = new FormData(event.currentTarget)

    try {
      await syncCartToBackend()
      const addressId = await resolveAddressId(formData)
      if (method === 'COD') {
        const { data } = await orderService.place('COD', addressId)
        finishOrder(data.orderId)
      } else {
        await payWithRazorpay(addressId)
        waitingForPayment = true
      }
    } catch (requestError) {
      setError(getErrorMessage(requestError))
    } finally {
      if (!waitingForPayment) setPlacing(false)
    }
  }

  return (
    <AnimatePresence>
      {overlay === 'checkout' && (
        <div className="modal-layer">
          <motion.div
            className="modal checkout"
            initial={{ opacity: 0, y: 30, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.98 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          >
            {done ? (
              <div className="success">
                <div className="success-icon"><Icon name="check" /></div>
                <h3>Order confirmed</h3>
                <p>{orderId ? `Your order #${orderId} has been placed.` : 'Your order has been placed.'}</p>
                <button className="btn" onClick={closeAll}><span>Keep shopping</span></button>
              </div>
            ) : !user ? (
              <div className="success">
                <h3>Sign in to checkout</h3>
                <p>Your bag is saved while you sign in or create an account.</p>
                <button className="btn" onClick={() => setOverlay('account')}><span>Sign in or create account</span></button>
              </div>
            ) : (
              <div className="checkout-grid">
                <div className="checkout-main">
                  <div className="checkout-head">
                    <h3>Secure checkout</h3>
                    <button className="close-btn" onClick={closeAll}><Icon name="close" /></button>
                  </div>

                  <div className="steps"><span className="on" /><span className="on" /><span /></div>

                  <form onSubmit={submit}>
                    {addresses.length > 0 && (
                      <label className="field">
                        <span>Delivery address</span>
                        <select className="input" value={selectedAddressId} onChange={(event) => setSelectedAddressId(event.target.value)}>
                          {addresses.map((address) => (
                            <option key={address.id} value={address.id}>
                              {address.fullName} · {address.addressLine1}, {address.city}
                            </option>
                          ))}
                          <option value="">Add a new address</option>
                        </select>
                      </label>
                    )}

                    {!selectedAddressId && (
                      <>
                        <div className="two">
                          <label className="field"><span>Full name</span><input className="input" name="fullName" autoComplete="name" required /></label>
                          <label className="field"><span>Phone</span><input className="input" name="phone" type="tel" autoComplete="tel" required /></label>
                        </div>
                        <label className="field"><span>Address</span><input className="input" name="addressLine1" autoComplete="address-line1" required /></label>
                        <label className="field"><span>Apartment, suite (optional)</span><input className="input" name="addressLine2" autoComplete="address-line2" /></label>
                        <div className="two">
                          <label className="field"><span>City</span><input className="input" name="city" autoComplete="address-level2" required /></label>
                          <label className="field"><span>State</span><input className="input" name="state" autoComplete="address-level1" required /></label>
                        </div>
                        <label className="field"><span>Pincode</span><input className="input" name="postalCode" inputMode="numeric" pattern="[0-9]{6}" autoComplete="postal-code" required /></label>
                      </>
                    )}

                    {loadingAddresses && <p className="muted-note center">Loading saved addresses…</p>}
                    <p className="field-label">Payment method</p>
                    <div className="methods">
                      {METHODS.map(([value, title, note]) => (
                        <button
                          type="button"
                          key={value}
                          className={`method ${method === value ? 'active' : ''}`}
                          onClick={() => setMethod(value)}
                        >
                          <span className="radio" />
                          <span><strong>{title}</strong><small>{note}</small></span>
                        </button>
                      ))}
                    </div>

                    {error && <p className="muted-note center" role="alert" style={{ color: '#b42318' }}>{error}</p>}
                    <button className="btn btn-full" type="submit" disabled={placing || loadingAddresses}>
                      <span>
                        {placing ? 'Processing…' : method === 'COD' ? `Place order · ${money(subtotal)}` : `Pay securely · ${money(subtotal)}`}
                      </span>
                    </button>
                    <p className="muted-note center">
                      {method === 'COD'
                        ? 'Your order will be sent to the store for confirmation.'
                        : 'Payment is processed securely by Razorpay. Card details are never entered on this site.'}
                    </p>
                  </form>
                </div>

                <aside className="checkout-side">
                  <h4>Order summary</h4>
                  {cart.map((item) => (
                    <div className="sum-row" key={item.id}>
                      <span>{item.name} × {item.quantity}</span>
                      <strong>{money(item.price * item.quantity)}</strong>
                    </div>
                  ))}
                  <div className="sum-row"><span>Lens package</span><strong>Included</strong></div>
                  <div className="sum-row"><span>Delivery</span><strong>Free</strong></div>
                  <div className="sum-row"><span>You save</span><strong>{money(savings)}</strong></div>
                  <div className="sum-row total"><span>Total</span><span>{money(subtotal)}</span></div>
                  <p className="muted-note">The server checks the catalog price and stock before creating the order.</p>
                </aside>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
