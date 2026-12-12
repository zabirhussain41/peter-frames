import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useStore } from '../../store/StoreProvider.jsx'
import { useAuth } from '../../context/AuthContext.jsx'
import { productService } from '../../services/catalogService.js'
import { PRODUCTS } from '../../data/products.js'
import Icon from '../Icon.jsx'

export default function AuthModal() {
  const { overlay, closeAll, notify, completeAuthentication } = useStore()
  const { user, login, register, logout } = useAuth()
  const [mode, setMode] = useState('login')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [catalogBusy, setCatalogBusy] = useState(false)
  const [catalogError, setCatalogError] = useState('')
  const [catalogMessage, setCatalogMessage] = useState('')
  const [initialStock, setInitialStock] = useState('')

  const submit = async (event) => {
    event.preventDefault()
    setError('')
    setBusy(true)
    const form = new FormData(event.currentTarget)
    const username = String(form.get('username') || '').trim()
    const password = String(form.get('password') || '')

    try {
      if (mode === 'register') {
        await register({
          username,
          email: String(form.get('email') || '').trim(),
          fullName: String(form.get('fullName') || '').trim(),
          password,
        })
      }
      await login(username, password)
      completeAuthentication()
      notify(mode === 'register' ? 'Account created' : 'You are signed in')
    } catch (requestError) {
      setError(requestError.message || 'Unable to sign in. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  const importCatalog = async () => {
    const stock = Number(initialStock)
    if (!Number.isInteger(stock) || stock < 1) {
      setCatalogError('Enter the actual available stock for each new frame.')
      return
    }

    setCatalogError('')
    setCatalogMessage('')
    setCatalogBusy(true)
    let added = 0

    try {
      const { data } = await productService.list({ page: 0, size: 100 })
      const existingNames = new Set((data?.content || []).map((product) => product.name.trim().toLowerCase()))
      for (const product of PRODUCTS) {
        if (existingNames.has(product.name.trim().toLowerCase())) continue
        await productService.create({
          name: product.name,
          description: product.blurb,
          price: product.price,
          originalPrice: product.mrp,
          stock,
          imageUrl: product.image,
          badge: product.badge,
          active: true,
        })
        added += 1
      }
      setCatalogMessage(added ? `Added ${added} frames to the live catalog.` : 'All store frames are already in the live catalog.')
      notify(added ? 'Store catalog is ready for checkout' : 'Store catalog is already up to date')
    } catch (requestError) {
      setCatalogError(
        added
          ? `Added ${added} frames before the import stopped: ${requestError.message || 'Request failed'}`
          : requestError.message || 'Could not import the store catalog.'
      )
    } finally {
      setCatalogBusy(false)
    }
  }

  return (
    <AnimatePresence>
      {overlay === 'account' && (
        <div className="modal-layer">
          <motion.div
            className="modal"
            initial={{ opacity: 0, y: 30, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.98 }}
            transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="panel-head">
              <h3>{user ? 'Your account' : mode === 'login' ? 'Welcome back' : 'Create your account'}</h3>
              <button className="close-btn" onClick={closeAll}><Icon name="close" /></button>
            </div>

            {user ? (
              <div>
                <p className="muted-note center">Signed in as {user.username}</p>
                {user.role === 'ADMIN' && (
                  <div className="field">
                    <span>Store catalog setup</span>
                    <p className="muted-note">Add the frames shown on this site to live inventory. Enter the actual stock available for each new frame.</p>
                    <input
                      className="input"
                      type="number"
                      min="1"
                      step="1"
                      value={initialStock}
                      onChange={(event) => setInitialStock(event.target.value)}
                      placeholder="Available stock per frame"
                      aria-label="Available stock per frame"
                    />
                    <button className="btn btn-full" type="button" onClick={importCatalog} disabled={catalogBusy}>
                      <span>{catalogBusy ? 'Adding catalog…' : 'Add store frames to inventory'}</span>
                    </button>
                    {catalogError && <p className="muted-note center" role="alert" style={{ color: '#b42318' }}>{catalogError}</p>}
                    {catalogMessage && <p className="muted-note center" role="status">{catalogMessage}</p>}
                  </div>
                )}
                <button className="btn btn-full" onClick={() => { logout(); notify('You are signed out'); closeAll() }}>
                  <span>Sign out</span>
                </button>
              </div>
            ) : (
              <>
                <div className="tabs">
                  <button type="button" className={`tab ${mode === 'login' ? 'active' : ''}`} onClick={() => { setMode('login'); setError('') }}>Sign in</button>
                  <button type="button" className={`tab ${mode === 'register' ? 'active' : ''}`} onClick={() => { setMode('register'); setError('') }}>Create account</button>
                </div>

                <form onSubmit={submit}>
                  {mode === 'register' && (
                    <>
                      <label className="field"><span>Full name</span><input className="input" name="fullName" required autoComplete="name" /></label>
                      <label className="field"><span>Email</span><input className="input" name="email" type="email" required autoComplete="email" /></label>
                    </>
                  )}
                  <label className="field"><span>Username</span><input className="input" name="username" required minLength={3} autoComplete="username" /></label>
                  <label className="field"><span>Password</span>
                    <input className="input" name="password" type="password" minLength={mode === 'register' ? 8 : 1} required
                      autoComplete={mode === 'login' ? 'current-password' : 'new-password'} />
                  </label>
                  {error && <p className="muted-note center" role="alert" style={{ color: '#b42318' }}>{error}</p>}
                  <button className="btn btn-full" type="submit" disabled={busy}>
                    <span>{busy ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Create account'}</span>
                  </button>
                  <p className="muted-note center">Your account is securely managed by Peter Frames.</p>
                </form>
              </>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
