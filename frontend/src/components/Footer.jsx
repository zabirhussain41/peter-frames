import { useStore } from '../store/StoreProvider.jsx'
import Icon from './Icon.jsx'

export default function Footer() {
  const { notify } = useStore()

  const submit = (event) => {
    event.preventDefault()
    event.currentTarget.reset()
    notify('You are on the Peter Frame release list')
  }

  return (
    <footer className="footer">
      <div className="footer-main">
        <div className="footer-brand">
          <a className="brand" href="#top">Peter Frame<span className="brand-dot" /></a>
          <p>Eyewear built around real faces, shown in real 3D, priced without the showroom markup.</p>
          <form className="newsletter" onSubmit={submit}>
            <input type="email" required placeholder="Email for new drops" aria-label="Email" />
            <button aria-label="Subscribe"><Icon name="arrow" /></button>
          </form>
        </div>

        {[
          ['Shop', ['Eyeglasses', 'Sunglasses', 'Computer glasses', 'Kids frames']],
          ['Help', ['Prescription guide', 'Frame size guide', 'Delivery and returns', 'Contact support']],
          ['Company', ['Our craft', 'Materials', 'Store locator', 'Privacy']]
        ].map(([title, links]) => (
          <div className="footer-col" key={title}>
            <h3>{title}</h3>
            {links.map((link) => <a key={link} href="#collection">{link}</a>)}
          </div>
        ))}
      </div>

      <div className="footer-bottom">
        <span>© 2026 Peter Frame. Demo storefront, sample review data, no live orders.</span>
        <div className="pay">
          {['UPI', 'VISA', 'MASTERCARD', 'RuPay', 'COD'].map((badge) => <span key={badge}>{badge}</span>)}
        </div>
      </div>
    </footer>
  )
}
