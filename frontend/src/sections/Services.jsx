import Reveal from '../components/Reveal.jsx'
import Icon from '../components/Icon.jsx'

const ITEMS = [
  { icon: 'lens', title: 'Lenses included', text: 'Single-vision lenses with anti-glare are in the listed price. Blue-cut and progressive are paid upgrades at checkout.' },
  { icon: 'eye', title: 'Free eye test slot', text: 'Book a test at a partner store and your prescription is attached to the order automatically.' },
  { icon: 'rotate', title: '14-day fit exchange', text: 'If the width or bridge is wrong, swap the frame once at no cost within 14 days of delivery.' },
  { icon: 'shield', title: 'Verified payments', text: 'UPI, cards, net banking and COD, each confirmed server-side before the order enters production.' }
]

export default function Services() {
  return (
    <section className="section services-section">
      <Reveal className="sec-head">
        <div>
          <p className="kicker">More than a frame</p>
          <h2>Shop with clarity.</h2>
        </div>
        <p className="sec-sub">Everything that happens after you press buy, written out plainly.</p>
      </Reveal>

      <div className="services">
        {ITEMS.map((item, index) => (
          <Reveal key={item.title} delay={index * 0.07}>
            <article className="service">
              <div className="svc-icon"><Icon name={item.icon} /></div>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
            </article>
          </Reveal>
        ))}
      </div>
    </section>
  )
}
