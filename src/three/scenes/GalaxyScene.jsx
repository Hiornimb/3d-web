import { useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import * as THREE from 'three'
import Galaxy3D from '../Galaxy3D'
import { Starfield } from '../SpaceEnvironment'
import { getQuality } from '../../lib/device'

function IntroFlight({ controls }) {
  const { camera } = useThree()
  const done = useRef(false)
  const t = useRef(0)
  const from = useMemo(() => new THREE.Vector3(0, 46, 70), [])
  const to = useMemo(() => new THREE.Vector3(0, 5.5, 11.5), [])
  useFrame((_, delta) => {
    if (done.current) return
    t.current = Math.min(1, t.current + delta / 2.6)
    const e = 1 - Math.pow(1 - t.current, 4)
    camera.position.lerpVectors(from, to, e)
    camera.lookAt(0, 0, 0)
    if (t.current >= 1) {
      done.current = true
      if (controls.current) controls.current.enabled = true
    }
  })
  return null
}

export default function GalaxyScene({ galaxy }) {
  const q = useMemo(getQuality, [])
  const controls = useRef()
  // Sombrero is viewed edge-on: cancel the camera's elevation. Others lean toward the viewer.
  const tilt = galaxy.params.ring ? -0.44 : 0.35
  return (
    <>
      <IntroFlight controls={controls} />
      <Starfield count={q.low ? 1200 : 3000} inner={80} outer={160} />
      <group rotation={[tilt, 0, 0.12]}>
        <Galaxy3D
          params={galaxy.params}
          count={q.low ? 26000 : 70000}
          speed={q.reducedMotion ? 0 : 0.08}
          sizeScale={q.low ? 70 : 95}
          dustLane={Boolean(galaxy.params.ring)}
        />
      </group>
      <OrbitControls
        ref={controls}
        enabled={false}
        enablePan={false}
        enableDamping
        minDistance={4}
        maxDistance={34}
        autoRotate={!q.reducedMotion}
        autoRotateSpeed={0.35}
      />
    </>
  )
}
