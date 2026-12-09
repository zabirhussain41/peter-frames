import { useRef, useState } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import HeroScene from '../three/HeroScene.jsx'
import { PRODUCTS, money } from '../data/products.js'
import { useStore } from '../store/StoreProvider.jsx'
import { useMagnetic } from '../hooks/useMagnetic.js'
import Icon from '../components/Icon.jsx'

const WORDS = ['See', 'your', 'style', 'from', 'every', 'angle.']

export default function Hero() {
  const [active, setActive] = useState(PRODUCTS[0])
  const { addToCart } = useStore()
  const magnet = useMagnetic(0.22)
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], [0, 120])
  const fade = useTransform(scrollYProgress, [0, 0.8], [1, 0])

  return (
    <section className="hero" id="top" ref={ref}>
      <div className="hero-grid">
        <motion.div className="hero-copy" style={{ y, opacity: fade }}>
          <p className="eyebrow">Collection 01 · Shipping now</p>

          <h1 className="hero-title">
            {WORDS.map((word, index) => (
              <motion.span
                key={word}
                initial={{ opacity: 0, y: 48, rotate: 3 }}
                animate={{ opacity: 1, y: 0, rotate: 0 }}
                transition={{ duration: 0.85, delay: 0.1 + index * 0.07, ease: [0.22, 1, 0.36, 1] }}
                className={index > 3 ? 'accent' : ''}
              >
                {word}{' '}
              </motion.span>
            ))}
          </h1>

          <motion.p
            className="hero-sub"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6, duration: 0.8 }}
          >
            Drag the frame to spin it, move your cursor to tilt it. Real geometry, real
            materials, real sizing, from {money(1299)}.
          </motion.p>

          <div className="hero-actions">
            <motion.button className="btn" onClick={() => addToCart(active)} {...magnet}>
              <span>Add {active.name} · {money(active.price)}</span>
              <Icon name="arrow" />
            </motion.button>
            <a className="btn btn-ghost" href="#collection"><span>Shop all frames</span></a>
          </div>

          <div className="proof">
            <Icon name="check" />
            <span>4.7 average from 9,400+ sample reviews · prescription ready</span>
          </div>
        </motion.div>

        <div className="hero-stage">
          <HeroScene product={active} />

          <div className="stage-top">
            <span className="pill">Interactive 360°</span>
            <span className="pill pill-live">Drag to spin</span>
          </div>

          <div className="stage-foot">
            <div className="stage-product">
              <strong>{active.name}</strong>
              <span>{active.material} · {money(active.price)}</span>
            </div>

            <div className="stage-switch">
              {PRODUCTS.slice(0, 4).map((product) => (
                <button
                  key={product.id}
                  className={`swatch-btn ${active.id === product.id ? 'active' : ''}`}
                  style={{ '--sw': product.colour }}
                  onClick={() => setActive(product)}
                  aria-label={`Preview ${product.name}`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
