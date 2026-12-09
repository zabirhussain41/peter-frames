import { useState } from 'react'
import { motion, useMotionTemplate, useMotionValue, useSpring, useTransform } from 'framer-motion'
import { money } from '../data/products.js'
import { useStore } from '../store/StoreProvider.jsx'
import Icon from './Icon.jsx'

export default function ProductCard({ product, index }) {
  const { addToCart, setQuickView, notify } = useStore()
  const [saved, setSaved] = useState(false)
  const [broken, setBroken] = useState(false)

  const mx = useMotionValue(0.5)
  const my = useMotionValue(0.5)
  const rotateY = useSpring(useTransform(mx, [0, 1], [-7, 7]), { stiffness: 200, damping: 20 })
  const rotateX = useSpring(useTransform(my, [0, 1], [6, -6]), { stiffness: 200, damping: 20 })
  const shine = useMotionTemplate`radial-gradient(420px circle at ${useTransform(mx, (v) => v * 100)}% ${useTransform(my, (v) => v * 100)}%, rgba(255,255,255,.42), transparent 55%)`

  const move = (event) => {
    const rect = event.currentTarget.getBoundingClientRect()
    mx.set((event.clientX - rect.left) / rect.width)
    my.set((event.clientY - rect.top) / rect.height)
  }
  const leave = () => { mx.set(0.5); my.set(0.5) }

  const off = Math.round(((product.mrp - product.price) / product.mrp) * 100)

  return (
    <motion.article
      className="card"
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.7, delay: (index % 3) * 0.08, ease: [0.22, 1, 0.36, 1] }}
      onPointerMove={move}
      onPointerLeave={leave}
      style={{ rotateX, rotateY, transformPerspective: 1000 }}
    >
      <div className="card-media" style={{ '--tone': product.bg }}>
        <span className="card-badge">{product.badge}</span>
        <button
          className={`card-wish ${saved ? 'on' : ''}`}
          onClick={() => { setSaved((v) => !v); notify(saved ? 'Removed from wishlist' : `${product.name} saved`) }}
          aria-label="Save"
        >
          <Icon name="heart" filled={saved} />
        </button>

        {broken ? (
          <div className="card-fallback"><Icon name="lens" /></div>
        ) : (
          <img
            className="card-img"
            src={product.image}
            alt={`${product.name} ${product.category === 'sun' ? 'sunglasses' : 'eyeglasses'}`}
            loading="lazy"
            onError={() => setBroken(true)}
          />
        )}
        <motion.span className="card-shine" style={{ backgroundImage: shine }} />
      </div>

      <div className="card-body">
        <p className="card-collection">{product.collection}</p>
        <div className="card-top">
          <h3 className="card-name">{product.name}</h3>
          <span className="rating"><Icon name="star" filled /> {product.rating}</span>
        </div>

        <p className="card-meta">
          {product.type} · {product.shape} · {product.size} · {product.dimensions}
        </p>

        <div className="price-row">
          <strong>{money(product.price)}</strong>
          <s>{money(product.mrp)}</s>
          <em>{off}% off</em>
        </div>
        <p className="reviews">{product.reviews.toLocaleString('en-IN')} reviews</p>

        <div className="colors">
          {product.swatches.map((colour) => (
            <span key={colour} className="dot" style={{ background: colour }} />
          ))}
          <small>{product.swatches.length} colours</small>
        </div>

        <div className="card-actions">
          <button className="btn-add" onClick={() => addToCart(product)}>Add to bag</button>
          <button className="btn-icon" onClick={() => setQuickView(product)} aria-label="3D and details">
            <Icon name="cube" />
          </button>
        </div>
      </div>
    </motion.article>
  )
}
