import { Suspense, useCallback, useRef } from 'react'
import { Canvas } from '@react-three/fiber'
import { ContactShadows, Environment, Float, PerspectiveCamera } from '@react-three/drei'
import Glasses from './Glasses.jsx'

export default function HeroScene({ product }) {
  const rotation = useRef({ x: -0.08, y: 0, z: 0 })
  const dragging = useRef(false)
  const lastX = useRef(0)
  const wrapper = useRef(null)

  const onPointerMove = useCallback((event) => {
    const node = wrapper.current
    if (!node) return
    const rect = node.getBoundingClientRect()
    const nx = (event.clientX - rect.left) / rect.width - 0.5
    const ny = (event.clientY - rect.top) / rect.height - 0.5
    node.style.setProperty('--mx', `${(nx + 0.5) * 100}%`)
    node.style.setProperty('--my', `${(ny + 0.5) * 100}%`)

    if (dragging.current) {
      rotation.current.y += (event.clientX - lastX.current) * 0.011
      lastX.current = event.clientX
    } else {
      rotation.current.y = nx * 1.05
      rotation.current.x = -0.08 - ny * 0.34
      rotation.current.z = nx * 0.07
    }
  }, [])

  const onPointerDown = (event) => {
    dragging.current = true
    lastX.current = event.clientX
    event.currentTarget.setPointerCapture?.(event.pointerId)
  }
  const stopDrag = () => { dragging.current = false }
  const onLeave = () => {
    dragging.current = false
    rotation.current.x = -0.08
    rotation.current.z = 0
  }

  return (
    <div
      ref={wrapper}
      className="stage"
      onPointerMove={onPointerMove}
      onPointerDown={onPointerDown}
      onPointerUp={stopDrag}
      onPointerLeave={onLeave}
    >
      <Canvas shadows dpr={[1, 1.8]} gl={{ antialias: true, alpha: true }}>
        <PerspectiveCamera makeDefault position={[0, 0.1, 7.1]} fov={32} />
        <hemisphereLight args={['#ffffff', '#6f6655', 1.5]} />
        <directionalLight position={[4, 6, 5]} intensity={2.6} castShadow shadow-mapSize={[1024, 1024]} />
        <directionalLight position={[-5, 1, -3]} intensity={1.4} color="#ffb08a" />
        <Suspense fallback={null}>
          <Float speed={1.5} rotationIntensity={0.08} floatIntensity={0.45} floatingRange={[-0.05, 0.1]}>
            <Glasses product={product} rotation={rotation} />
          </Float>
          <Environment preset="city" />
        </Suspense>
        <ContactShadows position={[0, -1.5, 0]} opacity={0.4} scale={9} blur={2.6} far={3} />
      </Canvas>
    </div>
  )
}
