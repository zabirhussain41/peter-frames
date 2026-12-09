import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { money } from '../../data/products.js'
import { useStore } from '../../store/StoreProvider.jsx'
import Icon from '../Icon.jsx'

const METHODS = [
  ['upi', 'UPI', 'Google Pay, PhonePe, Paytm or any UPI app'],
  ['card', 'Credit or debit card', 'Visa, Mastercard and RuPay'],
  ['bank', 'Net banking', 'Choose your bank in the secure window'],
  ['cod', 'Cash on delivery', 'Available on selected pincodes']
]

export default function CheckoutModal() {
  const { overlay, closeAll, cart, subtotal, savings, clearCart } = useStore()
  const [method, setMethod] = useState('upi')
  const [done, setDone] = useState(false)

  useEffect(() => { if (overlay === 'checkout') setDone(false) }, [overlay])

  const submit = (event) => {
    event.preventDefault()
    setDone(true)
    clearCart()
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
                <p>Order PF{String(Date.now()).slice(-6)} was created in this demo. No payment was taken and nothing ships.</p>
                <button className="btn" onClick={closeAll}><span>Keep shopping</span></button>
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
                    <div className="two">
                      <label className="field"><span>First name</span><input className="input" required /></label>
                      <label className="field"><span>Last name</span><input className="input" required /></label>
                    </div>
                    <label className="field"><span>Email</span><input className="input" type="email" required /></label>
                    <label className="field"><span>Delivery address</span><input className="input" required /></label>
                    <div className="two">
                      <label className="field"><span>City</span><input className="input" required /></label>
                      <label className="field"><span>Pincode</span><input className="input" inputMode="numeric" pattern="[0-9]{6}" required /></label>
                    </div>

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

                    {method === 'card' && (
                      <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="card-fields">
                        <label className="field"><span>Card number</span><input className="input" inputMode="numeric" placeholder="4111 1111 1111 1111" /></label>
                        <div className="two">
                          <label className="field"><span>Expiry</span><input className="input" placeholder="MM/YY" /></label>
                          <label className="field"><span>CVV</span><input className="input" type="password" maxLength={4} /></label>
                        </div>
                      </motion.div>
                    )}

                    {method === 'upi' && (
                      <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}>
                        <label className="field"><span>UPI ID</span><input className="input" placeholder="name@bank" /></label>
                      </motion.div>
                    )}

                    <button className="btn btn-full" type="submit"><span>Pay {money(subtotal)}</span></button>
                    <p className="muted-note center">Demo only. No card data is stored or sent anywhere.</p>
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
                  <p className="muted-note">
                    Production: create the payment session on your server, verify the signature in a webhook,
                    and only then mark the order paid.
                  </p>
                </aside>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
