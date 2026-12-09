import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { FAQS } from '../data/products.js'
import Reveal from '../components/Reveal.jsx'

export default function Faq() {
  const [open, setOpen] = useState(0)

  return (
    <section className="faq">
      <Reveal className="faq-head">
        <p className="kicker">Need to know</p>
        <h2>Questions, answered.</h2>
      </Reveal>

      {FAQS.map((item, index) => (
        <div className={`faq-row ${open === index ? 'open' : ''}`} key={item.q}>
          <button className="faq-q" onClick={() => setOpen(open === index ? -1 : index)}>
            {item.q}
            <span className="toggle" />
          </button>
          <AnimatePresence initial={false}>
            {open === index && (
              <motion.div
                className="faq-a"
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              >
                <p>{item.a}</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      ))}
    </section>
  )
}
