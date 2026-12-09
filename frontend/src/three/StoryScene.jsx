import { Suspense, useEffect, useRef } from 'react'
import { Canvas } from '@react-three/fiber'
import { ContactShadows, Environment, PerspectiveCamera } from '@react-three/drei'
import Glasses from './Glasses.jsx'

export default function StoryScene({ product, progress }) {
  const rotation = useRef({ x: -0.1, y: 0, z: 0 })

  useEffect(() => {
    const unsubscribe = progress.on('change', (value) => {
      rotation.current.y = value * Math.PI * 2.1
      rotation.current.x = -0.1 + Math.sin(value * Math.PI) * 0.4
      rotation.current.z = Math.sin(value * Math.PI * 2) * 0.12
    })
    return unsubscribe
  }, [progress])

  return (
    <Canvas shadows dpr={[1, 1.7]} gl={{ antialias: true, alpha: true }}>
      <PerspectiveCamera makeDefault position={[0, 0, 6.6]} fov={34} />
      <hemisphereLight args={['#ffffff', '#5d5648', 1.4]} />
      <directionalLight position={[3, 5, 4]} intensity={2.4} castShadow />
      <directionalLight position={[-4, 0, -3]} intensity={1.5} color="#8fd9ff" />
      <Suspense fallback={null}>
        <Glasses product={product} rotation={rotation} scale={1.05} />
        <Environment preset="studio" />
      </Suspense>
      <ContactShadows position={[0, -1.45, 0]} opacity={0.35} scale={8} blur={2.4} far={3} />
    </Canvas>
  )
}
