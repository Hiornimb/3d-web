import { useEffect, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import { createOrbitMaterial } from './shaders/materials'

const RINGS = [
  { r: 4.6, w: 0.012, tilt: [1.32, 0.18, 0.3], speed: 0.04, a: '#328bff', b: '#8fb8ff' },
  { r: 5.6, w: 0.009, tilt: [1.18, -0.32, -0.15], speed: -0.025, a: '#854bff', b: '#328bff' },
  { r: 6.5, w: 0.007, tilt: [1.45, 0.1, -0.42], speed: 0.018, a: '#6aa8ff', b: '#a77bff' },
]

export default function OrbitRings({ scale = 1, opacity = 0.9 }) {
  const mats = useMemo(
    () => RINGS.map((r) => createOrbitMaterial({ speed: r.speed, colorA: r.a, colorB: r.b, opacity })),
    [opacity],
  )
  useEffect(() => () => mats.forEach((m) => m.dispose()), [mats])
  useFrame((state) => {
    const t = state.clock.elapsedTime
    for (const m of mats) m.uniforms.uTime.value = t
  })
  return (
    <group scale={scale}>
      {RINGS.map((r, i) => (
        <mesh key={i} rotation={r.tilt} material={mats[i]}>
          <ringGeometry args={[r.r - r.w * r.r, r.r + r.w * r.r, 256, 1]} />
        </mesh>
      ))}
    </group>
  )
}
