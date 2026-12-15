import { Component, Suspense, useEffect, useRef, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { PerformanceMonitor } from '@react-three/drei'
import * as THREE from 'three'
import { getQuality } from '../lib/device'
import { appStore } from '../lib/store'

function hasWebGL() {
  try {
    const c = document.createElement('canvas')
    return Boolean(c.getContext('webgl2') || c.getContext('webgl'))
  } catch {
    return false
  }
}

class SceneErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { error: null }
  }
  static getDerivedStateFromError(error) {
    return { error }
  }
  componentDidCatch(error) {
    console.error('3D scene failed', error)
    appStore.set({ webglError: true })
    this.props.onError?.()
  }
  render() {
    if (this.state.error) return <SceneFallback />
    return this.props.children
  }
}

export function SceneFallback() {
  return (
    <div className="absolute inset-0 grid place-items-center bg-[radial-gradient(ellipse_at_60%_45%,#13306b_0%,#071329_40%,#030712_75%)]">
      <p className="glass max-w-xs rounded-2xl px-5 py-4 text-center text-sm text-white/70">
        Your browser couldn’t start 3D graphics. Try enabling hardware acceleration or using a recent browser.
      </p>
    </div>
  )
}

/**
 * Canvas wrapper: mounts when near the viewport, pauses rendering offscreen,
 * adapts pixel ratio to performance, and falls back gracefully without WebGL.
 */
export default function SceneCanvas({ children, camera, className = '', eager = false, onError, style, ...rest }) {
  const container = useRef(null)
  const [mounted, setMounted] = useState(eager)
  const [visible, setVisible] = useState(eager)
  const [supported] = useState(() => (typeof document === 'undefined' ? true : hasWebGL()))
  const [quality] = useState(getQuality)
  const [dpr, setDpr] = useState(() => Math.min(window.devicePixelRatio || 1, quality.maxDpr))

  useEffect(() => {
    const el = container.current
    if (!el) return
    const near = new IntersectionObserver(([e]) => e.isIntersecting && setMounted(true), { rootMargin: '120% 0px' })
    const vis = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { rootMargin: '10% 0px' })
    near.observe(el)
    vis.observe(el)
    return () => {
      near.disconnect()
      vis.disconnect()
    }
  }, [])

  useEffect(() => {
    if (!supported) {
      appStore.set({ webglError: true })
      onError?.()
    }
  }, [supported, onError])

  return (
    <div ref={container} className={className || 'relative'} style={style}>
      {!supported && <SceneFallback />}
      {supported && mounted && (
        <SceneErrorBoundary onError={onError}>
          <Canvas
            frameloop={visible ? 'always' : 'never'}
            dpr={dpr}
            camera={camera}
            gl={{ antialias: !quality.low, powerPreference: 'high-performance', alpha: false, stencil: false }}
            onCreated={({ gl, scene }) => {
              gl.toneMapping = THREE.ACESFilmicToneMapping
              gl.toneMappingExposure = 1.05
              scene.background = new THREE.Color('#030712')
            }}
            {...rest}
          >
            <PerformanceMonitor
              onDecline={() => setDpr(1)}
              onIncline={() => setDpr(Math.min(window.devicePixelRatio || 1, quality.maxDpr))}
              flipflops={3}
              onFallback={() => setDpr(1)}
            />
            <Suspense fallback={null}>{children}</Suspense>
          </Canvas>
        </SceneErrorBoundary>
      )}
    </div>
  )
}
