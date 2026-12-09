import { AnimatePresence, motion } from 'framer-motion'
import { useLenis } from './hooks/useLenis.js'
import { useStore } from './store/StoreProvider.jsx'
import Cursor from './components/Cursor.jsx'
import Header from './components/Header.jsx'
import Marquee from './components/Marquee.jsx'
import Footer from './components/Footer.jsx'
import CartDrawer from './components/overlays/CartDrawer.jsx'
import AuthModal from './components/overlays/AuthModal.jsx'
import CheckoutModal from './components/overlays/CheckoutModal.jsx'
import QuickView from './components/overlays/QuickView.jsx'
import Hero from './sections/Hero.jsx'
import Collection from './sections/Collection.jsx'
import Story from './sections/Story.jsx'
import Services from './sections/Services.jsx'
import FitBanner from './sections/FitBanner.jsx'
import Faq from './sections/Faq.jsx'

export default function App() {
  useLenis()

  const { theme, open, closeAll, toast } = useStore()

  return (
    <div className="app" data-theme={theme}>
      <div className="grain" />
      <Cursor />
      <Header />

      <main>
        <Hero />
        <Marquee />
        <Collection />
        <Story />
        <Services />
        <FitBanner />
        <Faq />
      </main>

      <Footer />

      <AnimatePresence>
        {open && (
          <motion.button
            className="scrim"
            aria-label="Close overlay"
            onClick={closeAll}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          />
        )}
      </AnimatePresence>

      <CartDrawer />
      <AuthModal />
      <CheckoutModal />
      <QuickView />

      <div className={`toast ${toast ? 'show' : ''}`} role="status">
        {toast}
      </div>
    </div>
  )
}
