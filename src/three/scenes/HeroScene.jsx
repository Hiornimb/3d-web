import { useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { Environment, Lightformer } from '@react-three/drei'
import * as THREE from 'three'
import Planet from '../Planet'
import Spaceship from '../Spaceship'
import OrbitRings from '../OrbitRings'
import { Asteroids, Nebula, Starfield } from '../SpaceEnvironment'
import { planetById } from '../../data/planets'
import { getQuality, useIsMobile } from '../../lib/device'

const SUN = [30, 11, 16]
const NEBULA_COLORS = ['#5c2c91', '#854bff', '#2c4fb8', '#7a2c8f']

function Rig({ reducedMotion, isMobile }) {
  const { camera } = useThree()
  const look = useMemo(() => new THREE.Vector3(isMobile ? 0 : 0.6, isMobile ? -0.6 : 0, 0), [isMobile])
  useFrame((state, delta) => {
    const amt = reducedMotion ? 0 : 1
    const tx = state.pointer.x * 0.75 * amt
    const ty = state.pointer.y * 0.45 * amt
    camera.position.x = THREE.MathUtils.damp(camera.position.x, tx, 2, delta)
    camera.position.y = THREE.MathUtils.damp(camera.position.y, ty, 2, delta)
    camera.position.z = isMobile ? 15 : 11
    camera.lookAt(look)
  })
  return null
}

function ShipOrbit({ center, reducedMotion, low }) {
  const ship = useRef()
  const ahead = useMemo(() => new THREE.Vector3(), [])
  const tilt = useMemo(() => new THREE.Euler(0.32, 0, -0.18), [])
  const pos = (t, out) => {
    out.set(Math.cos(t) * 5.0, Math.sin(t * 2) * 0.25, Math.sin(t) * 4.1).applyEuler(tilt)
    return out.add(center)
  }
  const progress = useRef(2.2)
  useFrame((_, delta) => {
    if (!ship.current) return
    progress.current += Math.min(delta, 0.05) * (reducedMotion ? 0.02 : 0.11)
    const t = progress.current
    pos(t, ship.current.position)
    pos(t + 0.05, ahead)
    ship.current.lookAt(ahead)
    ship.current.rotateZ(Math.sin(t * 1.4) * 0.12 - 0.25)
  })
  return <Spaceship ref={ship} scale={0.34} enginePower={low ? 0.9 : 1} />
}

export default function HeroScene({ onFirstFrame }) {
  const q = useMemo(getQuality, [])
  const isMobile = useIsMobile()
  const earth = planetById.earth
  const center = useMemo(() => new THREE.Vector3(...(isMobile ? [0, -2.9, -1] : [2.35, -0.15, 0])), [isMobile])
  const earthGroup = useRef()
  const frames = useRef(0)

  useFrame((state, delta) => {
    if (frames.current < 3) {
      frames.current++
      if (frames.current === 3) onFirstFrame?.()
    }
    if (earthGroup.current && !q.reducedMotion) {
      earthGroup.current.rotation.x = THREE.MathUtils.damp(earthGroup.current.rotation.x, -state.pointer.y * 0.08, 2, delta)
      earthGroup.current.rotation.z = THREE.MathUtils.damp(earthGroup.current.rotation.z, state.pointer.x * 0.05, 2, delta)
    }
  })

  return (
    <>
      <Rig reducedMotion={q.reducedMotion} isMobile={isMobile} />
      <ambientLight intensity={0.06} />
      <directionalLight position={SUN} intensity={2.4} color="#fff4e6" />
      <directionalLight position={[-12, -4, 6]} intensity={0.35} color="#5b7dff" />
      <Environment resolution={64} frames={1}>
        <Lightformer form="rect" intensity={2.5} position={[10, 5, 6]} scale={[10, 4, 1]} color="#d7e4ff" />
        <Lightformer form="rect" intensity={1.2} position={[-10, -2, 4]} scale={[8, 6, 1]} color="#4c6dff" />
        <Lightformer form="ring" intensity={0.8} position={[0, 8, -6]} scale={6} color="#9a6bff" />
      </Environment>

      <Starfield count={q.low ? 1800 : 4500} parallax={q.reducedMotion ? 0 : 0.05} />
      <Nebula count={q.low ? 50 : 110} spread={[34, 14, 10]} position={[16, 9, -55]} colors={NEBULA_COLORS} drift={q.reducedMotion ? 0 : 1.5} />
      <Nebula count={q.low ? 25 : 60} spread={[26, 10, 8]} position={[-28, -12, -60]} colors={NEBULA_COLORS} seed={9} opacity={0.6} drift={q.reducedMotion ? 0 : 1} />

      <group ref={earthGroup} position={center.toArray()} scale={isMobile ? 0.95 : 1}>
        <Planet visual={earth.visual} radius={2.75} sun={SUN} low={q.low} segments={q.low ? 96 : 160} spinScale={q.reducedMotion ? 0.15 : 0.45} rotation={[0, -1.4, 0]} />
        <OrbitRings scale={0.9} />
      </group>
      <ShipOrbit center={center} reducedMotion={q.reducedMotion} low={q.low} />
      <Asteroids count={q.low ? 14 : 38} area={[30, 16, 12]} center={[0, 0, -3]} speed={q.reducedMotion ? 0.1 : 1} />
    </>
  )
}
