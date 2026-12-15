import { useMemo } from 'react'
import { Environment, Float, Lightformer, OrbitControls } from '@react-three/drei'
import Spaceship from '../Spaceship'
import Planet from '../Planet'
import { Starfield } from '../SpaceEnvironment'
import { planetById } from '../../data/planets'
import { getQuality } from '../../lib/device'

const SUN = [20, 12, 10]
const MOON = { type: 0, colors: ['#9b9794', '#5e5b59', '#c4c0bb', '#9b9794'], scale: 3.6, polar: 2, spin: 0.02 }

export default function MissionScene() {
  const q = useMemo(getQuality, [])
  return (
    <>
      <ambientLight intensity={0.1} />
      <directionalLight position={SUN} intensity={2.6} color="#fff2e0" />
      <directionalLight position={[-8, -3, -6]} intensity={0.8} color="#5d7dff" />
      <Environment resolution={64} frames={1}>
        <Lightformer form="rect" intensity={3} position={[8, 6, 6]} scale={[10, 4, 1]} color="#e1ebff" />
        <Lightformer form="rect" intensity={1.4} position={[-8, -2, 5]} scale={[8, 6, 1]} color="#4c6dff" />
        <Lightformer form="ring" intensity={1} position={[0, 6, -8]} scale={5} color="#9a6bff" />
      </Environment>
      <Starfield count={q.low ? 1200 : 3000} inner={60} outer={120} />
      <Planet visual={planetById.earth.visual} radius={7} sun={SUN} position={[-6, -11, -26]} low={q.low} segments={q.low ? 64 : 128} spinScale={0.3} />
      <Planet visual={MOON} radius={1.4} sun={SUN} position={[12, 6, -30]} low={q.low} segments={48} />
      <Float speed={q.reducedMotion ? 0 : 1.2} rotationIntensity={0.25} floatIntensity={0.6}>
        <Spaceship rotation={[0.15, -0.7, 0]} scale={q.isMobile ? 0.78 : 1} />
      </Float>
      <OrbitControls
        enablePan={false}
        enableZoom={false}
        enableDamping
        autoRotate={!q.reducedMotion}
        autoRotateSpeed={0.5}
        minPolarAngle={0.6}
        maxPolarAngle={2.2}
      />
    </>
  )
}
