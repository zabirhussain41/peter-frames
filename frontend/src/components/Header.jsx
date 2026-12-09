import { useState } from 'react'
import { AnimatePresence, motion, useScroll, useSpring } from 'framer-motion'
import { useStore } from '../store/StoreProvider.jsx'
import Icon from './Icon.jsx'

const THEMES = [
  ['porcelain', '#ff6339', 'Porcelain'],
  ['noir', '#15181a', 'Noir'],
  ['glacier', '#9ad9d1', 'Glacier']
]

const LINKS = [
  ['#collection', 'Eyeglasses'],
  ['#collection', 'Sunglasses'],
  ['#craft', 'Our craft'],
  ['#fit', 'Fit finder']
]

export default function Header() {
  const { theme, setTheme, count, setOverlay } = useStore()
  const [menu, setMenu] = useState(false)
  const { scrollYProgress } = useScroll()
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 26, mass: 0.3 })

  return (
    <>
      <div className="announce">
        <span>Free lens fitting on every frame</span>
        <i />
        <span>Spin any frame in 3D before you buy</span>
        <i />
        <span>14-day fit exchange</span>
      </div>

      <header className="header">
        <motion.div className="progress" style={{ scaleX: progress }} />
        <nav className="nav">
          <div className="nav-links">
            {LINKS.map(([href, label]) => (
              <a key={label} className="nav-link" href={href}>{label}</a>
            ))}
          </div>

          <a className="brand" href="#top">Peter Frame<span className="brand-dot" /></a>

          <div className="nav-actions">
            <div className="theme-switch">
              {THEMES.map(([value, colour, label]) => (
                <button
                  key={value}
                  className={`theme-dot ${theme === value ? 'active' : ''}`}
                  style={{ background: colour }}
                  onClick={() => setTheme(value)}
                  aria-label={`${label} theme`}
                />
              ))}
            </div>

            <button className="icon-btn hide-sm" onClick={() => setOverlay('account')} aria-label="Account">
              <Icon name="user" />
            </button>

            <button className="icon-btn" onClick={() => setOverlay('cart')} aria-label="Bag">
              <Icon name="bag" />
              <span className="bag-count">{count}</span>
            </button>

            <button className="icon-btn menu-btn" onClick={() => setMenu((v) => !v)} aria-label="Menu">
              <Icon name={menu ? 'close' : 'menu'} />
            </button>
          </div>
        </nav>
      </header>

      <AnimatePresence>
        {menu && (
          <motion.div
            className="mobile-menu"
            initial={{ y: '-100%' }}
            animate={{ y: 0 }}
            exit={{ y: '-100%' }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          >
            {LINKS.map(([href, label]) => (
              <a key={label} href={href} onClick={() => setMenu(false)}>{label}<span>→</span></a>
            ))}
            <a href="#top" onClick={(event) => { event.preventDefault(); setMenu(false); setOverlay('account') }}>
              Account<span>→</span>
            </a>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
