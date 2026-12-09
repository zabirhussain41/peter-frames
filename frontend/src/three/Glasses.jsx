import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

function roundedRect(cx, w, h, r) {
  const shape = new THREE.Shape()
  shape.moveTo(cx - w / 2 + r, h / 2)
  shape.lineTo(cx + w / 2 - r, h / 2)
  shape.quadraticCurveTo(cx + w / 2, h / 2, cx + w / 2, h / 2 - r)
  shape.lineTo(cx + w / 2, -h / 2 + r)
  shape.quadraticCurveTo(cx + w / 2, -h / 2, cx + w / 2 - r, -h / 2)
  shape.lineTo(cx - w / 2 + r, -h / 2)
  shape.quadraticCurveTo(cx - w / 2, -h / 2, cx - w / 2, -h / 2 + r)
  shape.lineTo(cx - w / 2, h / 2 - r)
  shape.quadraticCurveTo(cx - w / 2, h / 2, cx - w / 2 + r, h / 2)
  return shape
}

function lensShape(kind, cx, side) {
  if (kind === 'round') {
    const shape = new THREE.Shape()
    shape.absellipse(cx, 0, 0.87, 0.66, 0, Math.PI * 2, false, 0)
    return shape
  }
  if (kind === 'aviator') {
    const shape = new THREE.Shape()
    const inner = cx - side * 0.76
    const outer = cx + side * 0.78
    shape.moveTo(inner, 0.54)
    shape.bezierCurveTo(cx, 0.73, outer, 0.64, outer, 0.42)
    shape.bezierCurveTo(outer, -0.26, cx + 0.35 * side, -0.78, cx, -0.73)
    shape.bezierCurveTo(cx - 0.46 * side, -0.69, inner, -0.26, inner, 0.54)
    return shape
  }
  if (kind === 'soft') return roundedRect(cx, 1.72, 1.24, 0.4)
  return roundedRect(cx, 1.78, 1.2, 0.26)
}

function shrink(source, scale, cx) {
  const points = source.getPoints(90)
  const shape = new THREE.Shape()
  points.forEach((point, index) => {
    const x = cx + (point.x - cx) * scale
    const y = point.y * scale
    index === 0 ? shape.moveTo(x, y) : shape.lineTo(x, y)
  })
  shape.closePath()
  return shape
}

function rimGeometry(kind, cx, side) {
  const outer = lensShape(kind, cx, side)
  outer.holes.push(shrink(outer, kind === 'aviator' ? 0.9 : 0.85, cx))
  const geometry = new THREE.ExtrudeGeometry(outer, {
    depth: 0.15,
    bevelEnabled: true,
    bevelSegments: 4,
    steps: 1,
    bevelSize: 0.035,
    bevelThickness: 0.035,
    curveSegments: 40
  })
  geometry.center()
  return geometry
}

function tubeGeometry(points, radius) {
  const curve = new THREE.CatmullRomCurve3(
    points.map((point) => new THREE.Vector3(...point)),
    false,
    'centripetal'
  )
  return new THREE.TubeGeometry(curve, 64, radius, 14, false)
}

export default function Glasses({ product, rotation, scale = 1 }) {
  const group = useRef(null)
  const kind = product.shape === 'cat' ? 'square' : product.shape

  const geometries = useMemo(() => {
    const thin = kind === 'aviator'
    return {
      leftRim: rimGeometry(kind, -1.02, -1),
      rightRim: rimGeometry(kind, 1.02, 1),
      lens: new THREE.ShapeGeometry(lensShape(kind, 0, 1), 56),
      bridge: tubeGeometry(
        [[-0.24, 0.14, 0.02], [0, 0.34, 0.1], [0.24, 0.14, 0.02]],
        thin ? 0.035 : 0.062
      ),
      brow: thin
        ? tubeGeometry([[-1.82, 0.58, 0.01], [0, 0.73, 0.06], [1.82, 0.58, 0.01]], 0.034)
        : null,
      leftArm: tubeGeometry(
        [[-1.9, 0.3, -0.02], [-2.2, 0.26, -0.26], [-2.6, 0.13, -1.6], [-2.5, -0.06, -2.5]],
        0.052
      ),
      rightArm: tubeGeometry(
        [[1.9, 0.3, -0.02], [2.2, 0.26, -0.26], [2.6, 0.13, -1.6], [2.5, -0.06, -2.5]],
        0.052
      ),
      hinge: new THREE.CylinderGeometry(0.066, 0.066, 0.2, 20),
      pad: new THREE.SphereGeometry(0.1, 24, 16)
    }
  }, [kind])

  useFrame((_, rawDelta) => {
    const node = group.current
    if (!node || !rotation) return
    const delta = Math.min(rawDelta, 0.1)
    node.rotation.x = THREE.MathUtils.damp(node.rotation.x, rotation.current.x, 5, delta)
    node.rotation.y = THREE.MathUtils.damp(node.rotation.y, rotation.current.y, 5, delta)
    node.rotation.z = THREE.MathUtils.damp(node.rotation.z, rotation.current.z ?? 0, 5, delta)
  })

  const sun = product.category === 'sun'

  return (
    <group ref={group} scale={scale} dispose={null}>
      {[geometries.leftRim, geometries.rightRim].map((geometry, index) => (
        <mesh key={index} geometry={geometry} position={[index ? 1.02 : -1.02, 0, -0.07]} castShadow receiveShadow>
          <meshPhysicalMaterial
            color={product.colour}
            roughness={product.metal ? 0.22 : 0.16}
            metalness={product.metal ? 0.85 : 0.04}
            clearcoat={1}
            clearcoatRoughness={0.1}
            envMapIntensity={1.35}
          />
        </mesh>
      ))}

      {[-1.02, 1.02].map((x) => (
        <mesh key={x} geometry={geometries.lens} position={[x, 0, 0.02]}>
          <meshPhysicalMaterial
            color={product.tint}
            transparent
            opacity={sun ? 0.72 : 0.24}
            transmission={sun ? 0.2 : 0.85}
            thickness={0.2}
            ior={1.52}
            roughness={0.04}
            metalness={0}
            clearcoat={1}
            side={THREE.DoubleSide}
          />
        </mesh>
      ))}

      {[geometries.bridge, geometries.brow, geometries.leftArm, geometries.rightArm]
        .filter(Boolean)
        .map((geometry, index) => (
          <mesh key={index} geometry={geometry} castShadow>
            <meshPhysicalMaterial
              color={product.colour}
              roughness={product.metal ? 0.22 : 0.18}
              metalness={product.metal ? 0.85 : 0.04}
              clearcoat={1}
              envMapIntensity={1.2}
            />
          </mesh>
        ))}

      {[-1, 1].map((side) => (
        <group key={side}>
          <mesh geometry={geometries.hinge} position={[side * 1.9, 0.28, 0.01]} rotation={[Math.PI / 2, 0, 0]}>
            <meshStandardMaterial color="#c8a363" metalness={0.9} roughness={0.2} />
          </mesh>
          <mesh geometry={geometries.pad} position={[side * 0.27, -0.2, -0.04]} scale={[0.64, 1.15, 0.42]}>
            <meshPhysicalMaterial color="#f3d9bd" transparent opacity={0.66} roughness={0.22} transmission={0.4} />
          </mesh>
        </group>
      ))}
    </group>
  )
}
