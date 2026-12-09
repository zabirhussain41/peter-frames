import { useRef } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import StoryScene from '../three/StoryScene.jsx'
import { PRODUCTS } from '../data/products.js'

const STEPS = [
  {
    title: 'Milled, not moulded',
    text: 'Rims are cut from block acetate and tumbled for ten hours, so edges stay soft against the temple.'
  },
  {
    title: 'Balanced on the nose',
    text: 'Pad position and temple length are tuned per size, which is why a 15 g frame can feel lighter than a 12 g one.'
  },
  {
    title: 'Lenses that match the frame',
    text: 'Every curve is cut for its own rim, so there is no gap, no rattle and no distortion at the edge of your view.'
  }
]

export default function Story() {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })

  return (
    <section className="story" id="craft" ref={ref}>
      <div className="story-sticky">
        <div className="story-canvas">
          <StoryScene product={PRODUCTS[3]} progress={scrollYProgress} />
          <motion.div
            className="story-ring"
            style={{ rotate: useTransform(scrollYProgress, [0, 1], [0, 220]) }}
          />
        </div>

        <div className="story-captions">
          {STEPS.map((step, index) => {
            const start = index / STEPS.length
            const end = (index + 1) / STEPS.length
            const opacity = useTransform(
              scrollYProgress,
              [
                Math.max(0, start - 0.08),
                Math.min(1, start + 0.06),
                Math.max(0, end - 0.06),
                Math.min(1, end + 0.04)
              ],
              [0, 1, 1, 0]
            )
            const y = useTransform(scrollYProgress, [start, end], [26, -26])
            return (
              <motion.div className="story-caption" key={step.title} style={{ opacity, y }}>
                <span className="step-num">0{index + 1}</span>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </motion.div>
            )
          })}
        </div>
      </div>

      <div className="story-spacer" aria-hidden="true" />
    </section>
  )
}
