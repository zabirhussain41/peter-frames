import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useStore } from '../../store/StoreProvider.jsx'
import Icon from '../Icon.jsx'

export default function AuthModal() {
  const { overlay, closeAll, notify } = useStore()
  const [mode, setMode] = useState('login')

  const submit = (event) => {
    event.preventDefault()
    const email = new FormData(event.currentTarget).get('email')
    closeAll()
    notify(mode === 'login' ? `Signed in as ${email} (demo)` : 'Demo account created')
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
              <h3>{mode === 'login' ? 'Welcome back' : 'Create your account'}</h3>
              <button className="close-btn" onClick={closeAll}><Icon name="close" /></button>
            </div>

            <div className="tabs">
              <button className={`tab ${mode === 'login' ? 'active' : ''}`} onClick={() => setMode('login')}>Sign in</button>
              <button className={`tab ${mode === 'register' ? 'active' : ''}`} onClick={() => setMode('register')}>Create account</button>
            </div>

            <form onSubmit={submit}>
              {mode === 'register' && (
                <label className="field"><span>Full name</span><input className="input" name="name" required autoComplete="name" /></label>
              )}
              <label className="field"><span>Email</span><input className="input" name="email" type="email" required autoComplete="email" /></label>
              <label className="field"><span>Password</span>
                <input className="input" name="password" type="password" minLength={6} required
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'} />
              </label>
              <button className="btn btn-full" type="submit"><span>{mode === 'login' ? 'Sign in' : 'Create account'}</span></button>
              <p className="muted-note center">Demo authentication. Wire this to a real server session before launch.</p>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
