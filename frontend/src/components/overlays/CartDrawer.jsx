import { AnimatePresence, motion } from 'framer-motion'
import { money } from '../../data/products.js'
import { useStore } from '../../store/StoreProvider.jsx'
import Icon from '../Icon.jsx'

export default function CartDrawer() {
  const { overlay, closeAll, cart, count, subtotal, savings, changeQuantity, removeItem, setOverlay } = useStore()

  return (
    <AnimatePresence>
      {overlay === 'cart' && (
        <motion.aside
          className="drawer"
          initial={{ x: '100%' }}
          animate={{ x: 0 }}
          exit={{ x: '100%' }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="panel-head">
            <h3>Your bag ({count})</h3>
            <button className="close-btn" onClick={closeAll} aria-label="Close"><Icon name="close" /></button>
          </div>

          <div className="cart-body">
            {cart.length === 0 ? (
              <div className="cart-empty">
                <div className="empty-icon"><Icon name="bag" /></div>
                <h4>Your bag is light.</h4>
                <p>Add a frame to see the full checkout flow.</p>
              </div>
            ) : (
              cart.map((item) => (
                <motion.div className="cart-item" key={item.id} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                  <img src={item.image} alt={item.name} loading="lazy" />
                  <div>
                    <h4>{item.name}</h4>
                    <small>{item.material} · {item.size} · {item.lens}</small>
                    <div className="qty">
                      <button onClick={() => changeQuantity(item.id, -1)} aria-label="Less">−</button>
                      <span>{item.quantity}</span>
                      <button onClick={() => changeQuantity(item.id, 1)} aria-label="More">+</button>
                    </div>
                  </div>
                  <div className="cart-price">
                    {money(item.price * item.quantity)}
                    <s>{money(item.mrp * item.quantity)}</s>
                    <button className="remove" onClick={() => removeItem(item.id)}>Remove</button>
                  </div>
                </motion.div>
              ))
            )}
          </div>

          {cart.length > 0 && (
            <div className="cart-foot">
              <div className="row"><span>Subtotal</span><strong>{money(subtotal)}</strong></div>
              <div className="row saving"><span>You save</span><strong>{money(savings)}</strong></div>
              <p className="muted-note">Single-vision lenses included. Add blue-cut or progressive at the lens step.</p>
              <button className="btn btn-full" onClick={() => setOverlay('checkout')}>
                <span>Checkout</span><Icon name="arrow" />
              </button>
            </div>
          )}
        </motion.aside>
      )}
    </AnimatePresence>
  )
}
