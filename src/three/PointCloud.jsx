import { forwardRef, useEffect, useMemo } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { createPointsMaterial } from './shaders/materials'

/** Renders a generated {positions, colors, sizes, phases} buffer as shader points. */
const PointCloud = forwardRef(function PointCloud(
  { data, attenuate = 0, drift = 0, twinkle = 0, opacity = 1, softness = 1.6, ...props },
  ref,
) {
  const dpr = useThree((s) => s.viewport.dpr)
  const material = useMemo(
    () => createPointsMaterial({ attenuate, drift, twinkle, opacity, softness, pixelRatio: dpr }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [attenuate, drift, twinkle, softness],
  )
  useEffect(() => () => material.dispose(), [material])
  useEffect(() => {
    material.uniforms.uPixelRatio.value = dpr
  }, [dpr, material])
  useEffect(() => {
    material.uniforms.uOpacity.value = opacity
  }, [opacity, material])
  useFrame((state) => {
    material.uniforms.uTime.value = state.clock.elapsedTime
  })
  return (
    <points ref={ref} material={material} frustumCulled={false} {...props}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[data.positions, 3]} />
        <bufferAttribute attach="attributes-aColor" args={[data.colors, 3]} />
        <bufferAttribute attach="attributes-aSize" args={[data.sizes, 1]} />
        <bufferAttribute attach="attributes-aPhase" args={[data.phases, 1]} />
      </bufferGeometry>
    </points>
  )
})

export default PointCloud
