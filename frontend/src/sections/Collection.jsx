import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { FILTERS, PRODUCTS } from '../data/products.js'
import ProductCard from '../components/ProductCard.jsx'
import Reveal from '../components/Reveal.jsx'

export default function Collection() {
  const [filter, setFilter] = useState('all')

  const list = PRODUCTS.filter((product) => {
    if (filter === 'all') return true
    if (filter === 'round') return product.shape === 'round'
    if (filter === 'angular') return ['square', 'soft', 'cat'].includes(product.shape)
    return product.category === filter
  })

  return (
    <section className="section" id="collection">
      <Reveal className="sec-head">
        <div>
          <p className="kicker">The frame edit</p>
          <h2>Designed to be seen.</h2>
        </div>
        <p className="sec-sub">
          Six original silhouettes with honest sizing, real material specs and a 3D view on every
          product. Prices include basic single-vision lenses.
        </p>
      </Reveal>

      <Reveal className="filters" delay={0.05}>
        {FILTERS.map(([value, label]) => (
          <button
            key={value}
            className={`chip ${filter === value ? 'active' : ''}`}
            onClick={() => setFilter(value)}
          >
            {label}
          </button>
        ))}
      </Reveal>

      <motion.div className="grid" layout>
        <AnimatePresence mode="popLayout">
          {list.map((product, index) => (
            <motion.div key={product.id} layout exit={{ opacity: 0, scale: 0.94 }} transition={{ duration: 0.35 }}>
              <ProductCard product={product} index={index} />
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>
    </section>
  )
}
