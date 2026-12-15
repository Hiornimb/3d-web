import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import {
  createAtmosphereMaterial,
  createCloudMaterial,
  createPlanetMaterial,
  createRingMaterial,
} from './shaders/materials'

const tmp = new THREE.Vector3()

/**
 * A fully procedural planet: shader surface, optional clouds, atmosphere and rings.
 * `sun` is the world-space position of the light source.
 */
const Planet = forwardRef(function Planet(
  { visual, radius = 1, sun = [30, 10, 10], low = false, segments = 96, spinScale = 1, atmosphereScale = 1, extraSpin, ...props },
  ref,
) {
  const group = useRef()
  const body = useRef()
  const clouds = useRef()
  const ringMesh = useRef()

  const materials = useMemo(() => {
    const surface = createPlanetMaterial(visual, { low, sun })
    const cloud = visual.clouds ? createCloudMaterial({ low, sun }) : null
    const atmo = visual.atmosphere
      ? createAtmosphereMaterial({
          color: visual.atmosphere.color,
          intensity: visual.atmosphere.intensity * atmosphereScale,
          sun,
        })
      : null
    const ring = visual.rings
      ? createRingMaterial({
          inner: visual.rings.inner * radius,
          outer: visual.rings.outer * radius,
          color: visual.rings.color,
          opacity: visual.rings.opacity,
          planetRadius: radius,
          sun,
        })
      : null
    return { surface, cloud, atmo, ring }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visual, low, radius])

  useEffect(() => () => Object.values(materials).forEach((m) => m?.dispose()), [materials])

  useImperativeHandle(ref, () => ({
    group: group.current,
    materials,
    setSun(v) {
      materials.surface.uniforms.uSunPos.value.copy(v)
      materials.cloud?.uniforms.uSunPos.value.copy(v)
      materials.atmo?.uniforms.uSunPos.value.copy(v)
      materials.ring?.uniforms.uSunPos.value.copy(v)
    },
  }))

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime
    const d = Math.min(delta, 0.05)
    materials.surface.uniforms.uTime.value = t
    if (body.current) {
      body.current.rotation.y += d * (visual.spin ?? 0.05) * spinScale
      if (extraSpin?.current) {
        body.current.rotation.y += extraSpin.current.velocity * d
        extraSpin.current.velocity *= Math.pow(0.04, d)
      }
    }
    if (clouds.current) {
      clouds.current.rotation.y += d * (visual.spin ?? 0.05) * spinScale * 1.25
      materials.cloud.uniforms.uTime.value = t
    }
    if (materials.ring && group.current) {
      materials.ring.uniforms.uPlanetCenter.value.copy(group.current.getWorldPosition(tmp))
    }
  })

  return (
    <group ref={group} {...props}>
      <group rotation={[0, 0, visual.tilt ?? 0]}>
        <mesh ref={body} material={materials.surface}>
          <sphereGeometry args={[radius, segments, segments / 2]} />
        </mesh>
        {materials.cloud && (
          <mesh ref={clouds} material={materials.cloud} scale={1.012}>
            <sphereGeometry args={[radius, segments, segments / 2]} />
          </mesh>
        )}
        {materials.ring && (
          <mesh ref={ringMesh} rotation={[-Math.PI / 2, 0, 0]} material={materials.ring}>
            <ringGeometry args={[visual.rings.inner * radius, visual.rings.outer * radius, 160, 1]} />
          </mesh>
        )}
      </group>
      {materials.atmo && (
        <mesh material={materials.atmo} scale={1.1}>
          <sphereGeometry args={[radius, 64, 32]} />
        </mesh>
      )}
    </group>
  )
})

export default Planet
