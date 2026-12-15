import { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import Planet from '../Planet'
import PointCloud from '../PointCloud'
import { Starfield } from '../SpaceEnvironment'
import { PLANETS } from '../../data/planets'
import { getQuality, useIsMobile } from '../../lib/device'
import { mulberry32 } from '../../lib/format'
import { createGlowMaterial } from '../shaders/materials'

export const SPACING = 10
const SUN = [-42, 9, 20]

function AuraParticles({ radius, color, active }) {
  const ref = useRef()
  const data = useMemo(() => {
    const rand = mulberry32(Math.round(radius * 100))
    const n = 500
    const positions = new Float32Array(n * 3)
    const colors = new Float32Array(n * 3)
    const sizes = new Float32Array(n)
    const phases = new Float32Array(n)
    const c = new THREE.Color(color)
    for (let i = 0; i < n; i++) {
      const a = rand() * Math.PI * 2
      const r = radius * (1.25 + rand() * 0.55)
      positions[i * 3] = Math.cos(a) * r
      positions[i * 3 + 1] = (rand() - 0.5) * radius * 0.25
      positions[i * 3 + 2] = Math.sin(a) * r
      const b = 0.3 + rand() * 0.7
      colors[i * 3] = c.r * b
      colors[i * 3 + 1] = c.g * b
      colors[i * 3 + 2] = c.b * b
      sizes[i] = 1 + rand() * 2.2
      phases[i] = rand() * 100
    }
    return { positions, colors, sizes, phases }
  }, [radius, color])
  const opacity = useRef(0)
  useFrame((_, delta) => {
    if (!ref.current) return
    opacity.current = THREE.MathUtils.damp(opacity.current, active ? 1 : 0, 3, delta)
    ref.current.material.uniforms.uOpacity.value = opacity.current
    ref.current.visible = opacity.current > 0.01
    ref.current.rotation.y += delta * 0.12
  })
  return <PointCloud ref={ref} data={data} twinkle={0.6} rotation={[0.25, 0, 0.1]} />
}

function CameraRig({ index, isMobile }) {
  const { camera } = useThree()
  const look = useRef(new THREE.Vector3())
  const target = useMemo(() => new THREE.Vector3(), [])
  const lookTarget = useMemo(() => new THREE.Vector3(), [])
  useFrame((state, delta) => {
    const p = PLANETS[index]
    const x = index * SPACING
    const r = p.radius * (p.visual.rings ? 1.45 : 1)
    if (isMobile) {
      target.set(x, r * 0.5, r * 4.6 + 2)
      lookTarget.set(x, -r * 0.55, 0)
    } else {
      target.set(x - r * 1.15 + state.pointer.x * 0.4, r * 0.35 + state.pointer.y * 0.25, r * 3.8 + 2)
      lookTarget.set(x - r * 1.15, 0, 0)
    }
    const k = 2.2
    camera.position.x = THREE.MathUtils.damp(camera.position.x, target.x, k, delta)
    camera.position.y = THREE.MathUtils.damp(camera.position.y, target.y, k, delta)
    camera.position.z = THREE.MathUtils.damp(camera.position.z, target.z, k, delta)
    look.current.x = THREE.MathUtils.damp(look.current.x, lookTarget.x, k * 1.2, delta)
    look.current.y = THREE.MathUtils.damp(look.current.y, lookTarget.y, k * 1.2, delta)
    look.current.z = THREE.MathUtils.damp(look.current.z, lookTarget.z, k * 1.2, delta)
    camera.lookAt(look.current)
  })
  return null
}

function SunGlow() {
  const mat = useMemo(() => createGlowMaterial({ color: '#ffd9a0', intensity: 1.6 }), [])
  useEffect(() => () => mat.dispose(), [mat])
  const ref = useRef()
  useFrame((state) => ref.current?.lookAt(state.camera.position))
  return (
    <mesh ref={ref} position={SUN} material={mat}>
      <planeGeometry args={[40, 40]} />
    </mesh>
  )
}

export default function ExplorerScene({ index, spins }) {
  const isMobile = useIsMobile()
  const q = useMemo(getQuality, [])
  const planetRefs = useRef([])
  const sun = useMemo(() => new THREE.Vector3(...SUN), [])

  useFrame((_, delta) => {
    planetRefs.current.forEach((ref, i) => {
      if (!ref) return
      const p = PLANETS[i]
      const focus = i === index ? 1 : 0.35
      const s = ref.materials.surface.uniforms.uExposure
      s.value = THREE.MathUtils.damp(s.value, focus, 3, delta)
      if (ref.materials.atmo) {
        const u = ref.materials.atmo.uniforms.uIntensity
        u.value = THREE.MathUtils.damp(u.value, p.visual.atmosphere.intensity * (i === index ? 1.35 : 0.4), 3, delta)
      }
    })
  })

  return (
    <>
      <CameraRig index={index} isMobile={isMobile} />
      <ambientLight intensity={0.05} />
      <SunGlow />
      <Starfield count={q.low ? 1500 : 3500} inner={120} outer={220} followCamera parallax={0.04} />
      {PLANETS.map((p, i) => (
        <group key={p.id} position={[i * SPACING, 0, 0]}>
          <Planet
            ref={(r) => (planetRefs.current[i] = r)}
            visual={p.visual}
            radius={p.radius}
            sun={sun.toArray()}
            low={q.low}
            segments={q.low ? 64 : 112}
            extraSpin={spins[i]}
            spinScale={1.4}
          />
          <AuraParticles radius={p.radius * (p.visual.rings ? 1.25 : 1)} color={p.visual.atmosphere.color} active={i === index} />
        </group>
      ))}
    </>
  )
}
