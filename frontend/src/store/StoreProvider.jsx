import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { useAuth } from '../context/AuthContext.jsx'

const StoreContext = createContext(null)
export const useStore = () => useContext(StoreContext)

export function StoreProvider({ children }) {
  const { user } = useAuth()
  const [theme, setTheme] = useState('porcelain')
  const [cart, setCart] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('peter_frames_cart') || '[]')
      return Array.isArray(saved) ? saved : []
    } catch {
      return []
    }
  })
  const [overlay, setOverlay] = useState(null) // cart | account | checkout
  const [quickView, setQuickView] = useState(null)
  const [toast, setToast] = useState('')
  const [checkoutPending, setCheckoutPending] = useState(false)
  const timer = useRef(null)

  const notify = useCallback((message) => {
    setToast(message)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setToast(''), 2400)
  }, [])

  const addToCart = useCallback((product, quantity = 1) => {
    setCart((current) => {
      const found = current.find((item) => item.id === product.id)
      if (found) {
        return current.map((item) =>
          item.id === product.id ? { ...item, quantity: item.quantity + quantity } : item
        )
      }
      return [...current, { ...product, quantity }]
    })
    notify(`${product.name} added to your bag`)
  }, [notify])

  const changeQuantity = useCallback((id, delta) => {
    setCart((current) =>
      current
        .map((item) => (item.id === id ? { ...item, quantity: item.quantity + delta } : item))
        .filter((item) => item.quantity > 0)
    )
  }, [])

  const removeItem = useCallback((id) => {
    setCart((current) => current.filter((item) => item.id !== id))
  }, [])

  const clearCart = useCallback(() => setCart([]), [])
  const requestCheckout = useCallback(() => {
    if (user) {
      setOverlay('checkout')
      return
    }
    setCheckoutPending(true)
    setOverlay('account')
    notify('Sign in or create an account to continue to checkout')
  }, [notify, user])
  const completeAuthentication = useCallback(() => {
    setOverlay(checkoutPending ? 'checkout' : null)
    setCheckoutPending(false)
  }, [checkoutPending])
  const closeAll = useCallback(() => {
    setOverlay(null)
    setQuickView(null)
    setCheckoutPending(false)
  }, [])

  const count = cart.reduce((sum, item) => sum + item.quantity, 0)
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0)
  const savings = cart.reduce((sum, item) => sum + (item.mrp - item.price) * item.quantity, 0)
  const open = Boolean(overlay || quickView)

  useEffect(() => {
    document.body.classList.toggle('locked', open)
    return () => document.body.classList.remove('locked')
  }, [open])

  useEffect(() => {
    localStorage.setItem('peter_frames_cart', JSON.stringify(cart))
  }, [cart])

  useEffect(() => {
    const escape = (event) => event.key === 'Escape' && closeAll()
    window.addEventListener('keydown', escape)
    return () => window.removeEventListener('keydown', escape)
  }, [closeAll])

  const value = useMemo(
    () => ({
      theme, setTheme,
      cart, count, subtotal, savings,
      addToCart, changeQuantity, removeItem, clearCart,
      requestCheckout, completeAuthentication,
      overlay, setOverlay, quickView, setQuickView, closeAll, open,
      toast, notify
    }),
    [theme, cart, count, subtotal, savings, addToCart, changeQuantity, removeItem,
     clearCart, requestCheckout, completeAuthentication, overlay, quickView, closeAll, open, toast, notify]
  )

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}
