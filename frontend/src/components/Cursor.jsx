import { useEffect, useRef } from 'react'

export default function Cursor() {
  const dot = useRef(null)
  const ring = useRef(null)
  const glow = useRef(null)

  useEffect(() => {
    if (window.matchMedia('(pointer: coarse)').matches) return

    let mouseX = innerWidth / 2
    let mouseY = innerHeight / 2
    let ringX = mouseX
    let ringY = mouseY
    let glowX = mouseX
    let glowY = mouseY
    let frame

    const move = (event) => {
      mouseX = event.clientX
      mouseY = event.clientY
      if (dot.current) dot.current.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0)`
    }

    const over = (event) => {
      const hit = event.target.closest('button, a, .card, .stage')
      ring.current?.classList.toggle('on', Boolean(hit))
      ring.current?.classList.toggle('drag', Boolean(event.target.closest('.stage')))
    }

    const loop = () => {
      ringX += (mouseX - ringX) * 0.17
      ringY += (mouseY - ringY) * 0.17
      glowX += (mouseX - glowX) * 0.07
      glowY += (mouseY - glowY) * 0.07
      if (ring.current) ring.current.style.transform = `translate3d(${ringX}px, ${ringY}px, 0)`
      if (glow.current) glow.current.style.transform = `translate3d(${glowX}px, ${glowY}px, 0)`
      frame = requestAnimationFrame(loop)
    }

    window.addEventListener('pointermove', move)
    document.addEventListener('pointerover', over)
    loop()

    return () => {
      window.removeEventListener('pointermove', move)
      document.removeEventListener('pointerover', over)
      cancelAnimationFrame(frame)
    }
  }, [])

  return (
    <>
      <div ref={glow} className="cursor-glow" />
      <div ref={dot} className="cursor-dot" />
      <div ref={ring} className="cursor-ring"><span>drag</span></div>
    </>
  )
}
