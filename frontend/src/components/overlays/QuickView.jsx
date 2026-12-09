import { AnimatePresence, motion } from 'framer-motion'
import HeroScene from '../../three/HeroScene.jsx'
import { money } from '../../data/products.js'
import { useStore } from '../../store/StoreProvider.jsx'
import Icon from '../Icon.jsx'

export default function QuickView() {
  const { quickView, closeAll, addToCart } = useStore()

  return (
    <AnimatePresence>
      {quickView && (
        <div className="modal-layer">
          <motion.div
            className="modal quick"
            initial={{ opacity: 0, y: 30, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.98 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="quick-grid">
              <div className="quick-stage">
                <HeroScene product={quickView} />
                <span className="pill quick-pill">Drag to spin · 360°</span>
              </div>

              <div className="quick-copy">
                <button className="close-btn float" onClick={closeAll}><Icon name="close" /></button>
                <p className="kicker">{quickView.collection}</p>
                <h3>{quickView.name}</h3>
                <div className="price-row big">
                  <strong>{money(quickView.price)}</strong>
                  <s>{money(quickView.mrp)}</s>
                  <em>{Math.round(((quickView.mrp - quickView.price) / quickView.mrp) * 100)}% off</em>
                </div>
                <p className="quick-blurb">{quickView.blurb}</p>

                <div className="spec-table">
                  {[
                    ['Frame type', quickView.type],
                    ['Frame width', quickView.width],
                    ['Dimensions', quickView.dimensions],
                    ['Material', quickView.material],
                    ['Weight', quickView.weight],
                    ['Included lens', quickView.lens]
                  ].map(([label, value]) => (
                    <div className="spec-row" key={label}>
                      <span>{label}</span>
                      <strong>{value}</strong>
                    </div>
                  ))}
                </div>

                <div className="quick-actions">
                  <button
                    className="btn"
                    onClick={() => {
                      addToCart(quickView)
                      closeAll()
                    }}
                  >
                    <span>Add to bag</span>
                    <Icon name="arrow" />
                  </button>
                  <button className="btn btn-ghost" onClick={closeAll}>
                    <span>Keep browsing</span>
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
