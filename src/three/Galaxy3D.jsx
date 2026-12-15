import { forwardRef, useEffect, useMemo } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { generateGalaxy } from './generators'
import { createGalaxyMaterial } from './shaders/materials'

const Galaxy3D = forwardRef(function Galaxy3D(
  { params, count = 30000, scale = 1, speed = 0.12, opacity = 1, sizeScale = 60, dustLane = false, ...props },
  ref,
) {
  const dpr = useThree((s) => s.viewport.dpr)
  const data = useMemo(() => generateGalaxy({ ...params, count }), [params, count])
  const material = useMemo(() => createGalaxyMaterial({ speed, scale: sizeScale }), [speed, sizeScale])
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
    <group ref={ref} scale={scale} {...props}>
      <points material={material} frustumCulled={false}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[data.positions, 3]} />
          <bufferAttribute attach="attributes-aColor" args={[data.colors, 3]} />
          <bufferAttribute attach="attributes-aSize" args={[data.sizes, 1]} />
        </bufferGeometry>
      </points>
      {dustLane && (
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[params.radius * 0.42, params.radius * 1.02, 128, 1]} />
          <meshBasicMaterial color="#05030a" transparent opacity={0.72} side={THREE.DoubleSide} depthWrite={false} />
        </mesh>
      )}
    </group>
  )
})

export default Galaxy3D
