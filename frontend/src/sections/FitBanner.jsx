import { useRef } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { useStore } from '../store/StoreProvider.jsx'
import { useMagnetic } from '../hooks/useMagnetic.js'
import Icon from '../components/Icon.jsx'

export default function FitBanner() {
  const { notify } = useStore()
  const magnet = useMagnetic(0.2)
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], ['-18%', '18%'])

  return (
    <section className="fit" id="fit" ref={ref}>
      <motion.div className="fit-blob" style={{ y }} />
      <p className="kicker">Two-minute fit finder</p>
      <h2>Your face has a shape. Your frame should know it.</h2>
      <p className="fit-sub">
        Answer four questions about your current frame width, bridge comfort and daily style, and
        the catalogue reorders itself by fit instead of by trend.
      </p>
      <motion.button className="btn btn-dark" onClick={() => notify('Fit finder opens here once your sizing quiz is connected')} {...magnet}>
        <span>Find my fit</span>
        <Icon name="arrow" />
      </motion.button>
    </section>
  )
}
