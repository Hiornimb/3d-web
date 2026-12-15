import { forwardRef, useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Billboard, RoundedBox } from '@react-three/drei'
import * as THREE from 'three'
import { createExhaustMaterial, createGlowMaterial } from './shaders/materials'
import { mulberry32 } from '../lib/format'

const HULL = { color: '#8d96a8', metalness: 0.85, roughness: 0.32 }
const DARK = { color: '#2a303c', metalness: 0.7, roughness: 0.5 }
const TRIM = { color: '#c9d1de', metalness: 0.9, roughness: 0.22 }

function Greebles({ count = 38, seed = 4, area = [0.9, 3.0], y = 0.33 }) {
  const mesh = useRef()
  const data = useMemo(() => {
    const rand = mulberry32(seed)
    return Array.from({ length: count }, () => ({
      x: (rand() - 0.5) * area[0],
      z: (rand() - 0.5) * area[1],
      sx: 0.05 + rand() * 0.18,
      sy: 0.02 + rand() * 0.06,
      sz: 0.05 + rand() * 0.3,
    }))
  }, [count, seed, area])
  useEffect(() => {
    const m = new THREE.Object3D()
    data.forEach((d, i) => {
      m.position.set(d.x, y + d.sy / 2, d.z)
      m.scale.set(d.sx, d.sy, d.sz)
      m.updateMatrix()
      mesh.current.setMatrixAt(i, m.matrix)
    })
    mesh.current.instanceMatrix.needsUpdate = true
  }, [data, y])
  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, count]}>
      <boxGeometry />
      <meshStandardMaterial {...DARK} />
    </instancedMesh>
  )
}

function Engine({ x, exhaust, glow, power = 1 }) {
  return (
    <group position={[x, -0.02, -2.05]}>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.36, 0.42, 0.9, 32, 1, true]} />
        <meshStandardMaterial {...TRIM} side={THREE.DoubleSide} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.1]}>
        <torusGeometry args={[0.4, 0.05, 12, 40]} />
        <meshStandardMaterial {...DARK} />
      </mesh>
      <mesh position={[0, 0, -0.38]}>
        <circleGeometry args={[0.33, 32]} />
        <meshBasicMaterial color={[0.6 * power, 0.85 * power, 2.4 * power]} toneMapped={false} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 0, -1.6]} rotation={[-Math.PI / 2, 0, 0]} material={exhaust}>
        <coneGeometry args={[0.32, 2.5, 24, 1, true]} />
      </mesh>
      <Billboard position={[0, 0, -0.6]}>
        <mesh material={glow}>
          <planeGeometry args={[2.4, 2.4]} />
        </mesh>
      </Billboard>
    </group>
  )
}

/**
 * Procedural spacecraft. Nose points down +Z so `lookAt` aligns it with travel.
 */
const Spaceship = forwardRef(function Spaceship({ enginePower = 1, ...props }, ref) {
  const exhaust = useMemo(() => createExhaustMaterial({ color: '#3d7bff' }), [])
  const glow = useMemo(() => createGlowMaterial({ color: '#4a8cff', intensity: 1.2 }), [])
  const lights = useRef()
  useEffect(() => () => {
    exhaust.dispose()
    glow.dispose()
  }, [exhaust, glow])

  useFrame((state) => {
    const t = state.clock.elapsedTime
    const pulse = (0.85 + Math.sin(t * 3.2) * 0.12 + Math.sin(t * 11) * 0.03) * enginePower
    exhaust.uniforms.uTime.value = t
    exhaust.uniforms.uPower.value = pulse
    glow.uniforms.uIntensity.value = pulse * 1.1
    if (lights.current) {
      const on = Math.sin(t * 2.4) > 0.6 ? 1 : 0.08
      lights.current.children.forEach((c, i) => {
        c.material.color.setRGB(i % 2 ? 3 * on : 0.3, i % 2 ? 0.4 * on : 2 * on, i % 2 ? 0.3 * on : 0.6)
      })
    }
  })

  return (
    <group ref={ref} {...props}>
      {/* Main fuselage */}
      <RoundedBox args={[1.3, 0.62, 3.6]} radius={0.12} smoothness={3} position={[0, 0, 0]}>
        <meshStandardMaterial {...HULL} />
      </RoundedBox>
      {/* Armored nose */}
      <mesh position={[0, -0.02, 2.35]} rotation={[Math.PI / 2, Math.PI / 4, 0]} scale={[1, 1, 0.55]}>
        <cylinderGeometry args={[0.2, 0.88, 1.5, 4, 1]} />
        <meshStandardMaterial {...HULL} flatShading />
      </mesh>
      {/* Cockpit canopy */}
      <mesh position={[0, 0.36, 1.2]} scale={[0.42, 0.22, 0.9]}>
        <sphereGeometry args={[1, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color="#0b1d3d" metalness={1} roughness={0.08} emissive="#14336e" emissiveIntensity={0.5} />
      </mesh>
      {/* Spine */}
      <RoundedBox args={[0.5, 0.22, 2.6]} radius={0.06} position={[0, 0.38, -0.4]}>
        <meshStandardMaterial {...TRIM} />
      </RoundedBox>
      {/* Side pods */}
      {[-1, 1].map((s) => (
        <group key={s}>
          <RoundedBox args={[0.42, 0.5, 2.9]} radius={0.1} position={[s * 0.86, -0.04, -0.35]}>
            <meshStandardMaterial {...DARK} />
          </RoundedBox>
          <mesh position={[s * 1.25, -0.08, -0.6]} rotation={[0, 0, s * -0.12]}>
            <boxGeometry args={[0.7, 0.06, 1.8]} />
            <meshStandardMaterial {...HULL} />
          </mesh>
          <mesh position={[s * 1.55, 0.12, -1.25]} rotation={[0, 0, s * -0.5]}>
            <boxGeometry args={[0.05, 0.5, 0.7]} />
            <meshStandardMaterial {...TRIM} />
          </mesh>
          {/* Accent light strip */}
          <mesh position={[s * 0.66, 0.1, 0.5]}>
            <boxGeometry args={[0.02, 0.04, 1.8]} />
            <meshBasicMaterial color={[0.4, 0.8, 2.6]} toneMapped={false} />
          </mesh>
          <Engine x={s * 0.48} exhaust={exhaust} glow={glow} power={enginePower} />
        </group>
      ))}
      {/* Antenna */}
      <mesh position={[0.2, 0.62, -1.2]}>
        <cylinderGeometry args={[0.012, 0.012, 0.5, 6]} />
        <meshStandardMaterial {...TRIM} />
      </mesh>
      <Greebles />
      {/* Navigation lights */}
      <group ref={lights}>
        {[
          [-1.6, -0.06, -0.9],
          [1.6, -0.06, -0.9],
          [0, 0.52, -1.7],
          [0, -0.34, 1.6],
        ].map((p, i) => (
          <mesh key={i} position={p}>
            <sphereGeometry args={[0.035, 8, 8]} />
            <meshBasicMaterial toneMapped={false} />
          </mesh>
        ))}
      </group>
      <pointLight position={[0, 0, -2.8]} color="#3f7dff" intensity={6 * enginePower} distance={6} decay={2} />
    </group>
  )
})

export default Spaceship
