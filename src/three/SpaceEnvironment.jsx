import { forwardRef, useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import PointCloud from './PointCloud'
import { generateNebula, generateStars } from './generators'
import { mulberry32 } from '../lib/format'

export function Starfield({ count = 3000, inner = 60, outer = 140, seed = 7, followCamera = false, parallax = 0 }) {
  const data = useMemo(() => generateStars({ count, inner, outer, seed }), [count, inner, outer, seed])
  const ref = useRef()
  useFrame((state) => {
    if (!ref.current) return
    if (followCamera) ref.current.position.copy(state.camera.position)
    if (parallax) {
      ref.current.rotation.y = THREE.MathUtils.lerp(ref.current.rotation.y, -state.pointer.x * parallax, 0.03)
      ref.current.rotation.x = THREE.MathUtils.lerp(ref.current.rotation.x, state.pointer.y * parallax * 0.6, 0.03)
    }
  })
  return (
    <group ref={ref}>
      <PointCloud data={data} twinkle={0.55} softness={2.2} />
    </group>
  )
}

export function Nebula({ count = 90, spread, seed = 3, colors, opacity = 1, drift = 1.2, ...props }) {
  const data = useMemo(() => generateNebula({ count, spread, seed, colors }), [count, spread, seed, colors])
  return <PointCloud data={data} attenuate={18} drift={drift} opacity={opacity} softness={2.4} {...props} />
}

function makeRockGeometry(seed) {
  const geo = new THREE.IcosahedronGeometry(1, 2)
  const rand = mulberry32(seed)
  const pos = geo.attributes.position
  const v = new THREE.Vector3()
  const offsets = Array.from({ length: 6 }, () => new THREE.Vector3(rand() - 0.5, rand() - 0.5, rand() - 0.5).normalize())
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i)
    let d = 1
    for (const o of offsets) d -= Math.max(0, v.dot(o) - 0.55) * 0.9
    d += (rand() - 0.5) * 0.08
    v.multiplyScalar(d)
    pos.setXYZ(i, v.x * 1.25, v.y * 0.85, v.z)
  }
  geo.computeVertexNormals()
  return geo
}

/** Instanced drifting asteroids — one draw call regardless of count. */
export const Asteroids = forwardRef(function Asteroids(
  { count = 40, area = [26, 14, 14], center = [0, 0, 0], sizeRange = [0.05, 0.28], seed = 5, speed = 1 },
  ref,
) {
  const mesh = useRef()
  const geometry = useMemo(() => makeRockGeometry(seed), [seed])
  const items = useMemo(() => {
    const rand = mulberry32(seed + 99)
    return Array.from({ length: count }, () => ({
      p: new THREE.Vector3((rand() - 0.5) * area[0], (rand() - 0.5) * area[1], (rand() - 0.5) * area[2]),
      v: new THREE.Vector3((rand() - 0.5) * 0.12, (rand() - 0.5) * 0.05, (rand() - 0.5) * 0.06),
      r: new THREE.Euler(rand() * 6, rand() * 6, rand() * 6),
      rv: new THREE.Vector3((rand() - 0.5) * 0.6, (rand() - 0.5) * 0.6, (rand() - 0.5) * 0.6),
      s: sizeRange[0] + Math.pow(rand(), 2.5) * (sizeRange[1] - sizeRange[0]),
    }))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [count, seed])
  useEffect(() => () => geometry.dispose(), [geometry])
  const dummy = useMemo(() => new THREE.Object3D(), [])
  useFrame((_, delta) => {
    const d = Math.min(delta, 0.05) * speed
    if (!mesh.current) return
    items.forEach((it, i) => {
      it.p.addScaledVector(it.v, d)
      for (let k = 0; k < 3; k++) {
        const half = area[k] / 2
        const axis = ['x', 'y', 'z'][k]
        if (it.p[axis] > half) it.p[axis] -= area[k]
        if (it.p[axis] < -half) it.p[axis] += area[k]
      }
      it.r.x += it.rv.x * d
      it.r.y += it.rv.y * d
      it.r.z += it.rv.z * d
      dummy.position.copy(it.p)
      dummy.rotation.copy(it.r)
      dummy.scale.setScalar(it.s)
      dummy.updateMatrix()
      mesh.current.setMatrixAt(i, dummy.matrix)
    })
    mesh.current.instanceMatrix.needsUpdate = true
  })
  return (
    <group ref={ref} position={center}>
      <instancedMesh ref={mesh} args={[geometry, undefined, count]} frustumCulled={false}>
        <meshStandardMaterial color="#5b5a66" roughness={0.95} metalness={0.05} flatShading />
      </instancedMesh>
    </group>
  )
})
