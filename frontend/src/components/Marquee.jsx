import { useRef } from 'react'
import { motion, useAnimationFrame, useMotionValue, useScroll, useVelocity, useTransform, useSpring } from 'framer-motion'

const WORDS = ['Spin it in 3D', 'Prescription ready', 'Free lens fitting', 'UPI and cards', '14-day exchange']

export default function Marquee() {
  const base = useMotionValue(0)
  const { scrollY } = useScroll()
  const velocity = useVelocity(scrollY)
  const smooth = useSpring(velocity, { damping: 50, stiffness: 400 })
  const factor = useTransform(smooth, [-1500, 0, 1500], [-3, 1, 3], { clamp: false })
  const direction = useRef(1)

  useAnimationFrame((_, delta) => {
    let move = direction.current * 2.2 * (delta / 1000)
    const boost = factor.get()
    direction.current = boost < 0 ? -1 : 1
    move += direction.current * move * Math.abs(boost)
    let next = base.get() + move
    if (next <= -50) next = 0
    if (next >= 0) next = -50
    base.set(next)
  })

  return (
    <div className="marquee">
      <motion.div className="marquee-track" style={{ x: useTransform(base, (v) => `${v}%`) }}>
        {[0, 1].map((group) => (
          <div className="marquee-group" key={group}>
            {WORDS.map((word) => <span key={word}>{word}</span>)}
          </div>
        ))}
      </motion.div>
    </div>
  )
}
