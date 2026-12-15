import { useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import Planet from '../Planet'
import Galaxy3D from '../Galaxy3D'
import { Nebula, Starfield } from '../SpaceEnvironment'
import { planetById } from '../../data/planets'
import { GALAXIES } from '../../data/galaxies'
import { getQuality } from '../../lib/device'

export const JOURNEY_POINTS = {
  earth: [0, 0, 0],
  mars: [-6, 1, -70],
  saturn: [8, -2, -150],
  nebula: [0, 0, -265],
  galaxy: [0, -14, -430],
}

const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]]

export default function JourneyScene({ state }) {
  const q = useMemo(getQuality, [])
  const { camera, scene } = useThree()
  const look = useMemo(() => new THREE.Vector3(), [])
  const nebulaRef = useRef()
  const galaxyRef = useRef()
  const offset = useRef({ x: 0, y: 0 })
  const saturnVisual = useMemo(() => ({ ...planetById.saturn.visual, tilt: 0.12 }), [])
  const marsSun = useMemo(() => add(JOURNEY_POINTS.mars, [38, 14, 28]), [])
  const saturnSun = useMemo(() => add(JOURNEY_POINTS.saturn, [60, 18, 30]), [])

  useFrame((frame, delta) => {
    const s = state.current
    const amt = q.reducedMotion || q.isMobile ? 0 : 1
    offset.current.x = THREE.MathUtils.damp(offset.current.x, frame.pointer.x * 0.5 * amt, 2, delta)
    offset.current.y = THREE.MathUtils.damp(offset.current.y, frame.pointer.y * 0.3 * amt, 2, delta)
    camera.position.set(s.cx + offset.current.x, s.cy + offset.current.y, s.cz)
    look.set(s.tx, s.ty, s.tz)
    camera.lookAt(look)
    if (scene.background?.isColor) scene.background.setRGB(s.r, s.g, s.b)
    if (nebulaRef.current) {
      nebulaRef.current.material.uniforms.uOpacity.value = s.nebula
      nebulaRef.current.visible = s.nebula > 0.01
    }
    if (galaxyRef.current) {
      galaxyRef.current.visible = s.galaxy > 0.01
      const pts = galaxyRef.current.children[0]?.children[0]
      if (pts?.material?.uniforms) pts.material.uniforms.uOpacity.value = s.galaxy
    }
  })

  return (
    <>
      <ambientLight intensity={0.05} />
      <Starfield count={q.low ? 2000 : 5000} inner={150} outer={260} followCamera />
      <Planet position={JOURNEY_POINTS.earth} visual={planetById.earth.visual} radius={3} sun={[40, 15, 30]} low={q.low} segments={q.low ? 96 : 144} spinScale={0.6} />
      <Planet position={JOURNEY_POINTS.mars} visual={planetById.mars.visual} radius={2.2} sun={marsSun} low={q.low} segments={q.low ? 64 : 112} spinScale={0.6} />
      <Planet position={JOURNEY_POINTS.saturn} visual={saturnVisual} radius={6} sun={saturnSun} low={q.low} segments={q.low ? 96 : 144} spinScale={0.4} />
      <group position={JOURNEY_POINTS.nebula}>
        <Nebula
          ref={nebulaRef}
          count={q.low ? 160 : 420}
          spread={[34, 20, 70]}
          seed={21}
          colors={['#5c2c91', '#854bff', '#c04bbf', '#328bff', '#ff6fa8']}
          drift={q.reducedMotion ? 0 : 2}
          opacity={0}
        />
      </group>
      <group ref={galaxyRef} position={JOURNEY_POINTS.galaxy} rotation={[0.28, 0, 0.18]}>
        <Galaxy3D params={GALAXIES[0].params} count={q.low ? 26000 : 70000} scale={17} sizeScale={q.low ? 900 : 1100} speed={q.reducedMotion ? 0 : 0.06} />
      </group>
    </>
  )
}
