import { useEffect, useMemo, useRef } from 'react'
import { generateGalaxy } from '../three/generators'
import { useReducedMotion } from '../lib/device'

const toSrgb = (v) => Math.round(Math.min(1, Math.pow(Math.max(0, v), 1 / 2.2)) * 255)

/** Lightweight 2D projection of the same procedural galaxy used in 3D — cheap enough for card grids. */
export default function GalaxyPreview({ galaxy, className = '', count = 7000, animate = false }) {
  const canvas = useRef(null)
  const reduced = useReducedMotion()
  const data = useMemo(() => {
    const g = generateGalaxy({ ...galaxy.params, count })
    const styles = new Array(count)
    for (let i = 0; i < count; i++) {
      styles[i] = `rgb(${toSrgb(g.colors[i * 3])},${toSrgb(g.colors[i * 3 + 1])},${toSrgb(g.colors[i * 3 + 2])})`
    }
    return { ...g, styles }
  }, [galaxy, count])

  useEffect(() => {
    const el = canvas.current
    if (!el) return
    const ctx = el.getContext('2d')
    const tilt = galaxy.params.tilt ?? 1.05
    const ct = Math.cos(tilt)
    const st = Math.sin(tilt)
    let angle = 0
    let raf
    let w = 0
    let h = 0

    const draw = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      if (el.clientWidth * dpr !== w || el.clientHeight * dpr !== h) {
        w = el.width = Math.max(1, Math.round(el.clientWidth * dpr))
        h = el.height = Math.max(1, Math.round(el.clientHeight * dpr))
      }
      ctx.globalCompositeOperation = 'source-over'
      ctx.clearRect(0, 0, w, h)
      const scale = (Math.min(w, h * 1.6) / galaxy.params.radius) * 0.4
      const cx = w / 2
      const cy = h / 2
      const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, scale * 1.6)
      glow.addColorStop(0, galaxy.params.inside + '88')
      glow.addColorStop(1, 'transparent')
      ctx.fillStyle = glow
      ctx.fillRect(0, 0, w, h)
      ctx.globalCompositeOperation = 'lighter'
      ctx.globalAlpha = 0.75
      const p = data.positions
      for (let i = 0; i < data.count; i++) {
        const x = p[i * 3]
        const y = p[i * 3 + 1]
        const z = p[i * 3 + 2]
        const r = Math.hypot(x, z)
        const a = Math.atan2(z, x) + angle / (0.6 + r * 0.35)
        const rx = Math.cos(a) * r
        const rz = Math.sin(a) * r
        const sx = cx + rx * scale
        const sy = cy + (rz * ct - y * st) * scale
        const s = data.sizes[i] * dpr * 0.9
        ctx.fillStyle = data.styles[i]
        ctx.fillRect(sx, sy, s, s)
      }
      ctx.globalAlpha = 1
    }

    let hovering = false
    const loop = () => {
      angle += 0.004
      draw()
      if (hovering) raf = requestAnimationFrame(loop)
    }
    draw()
    const parent = el.closest('[data-galaxy-card]') ?? el.parentElement
    const enter = () => {
      if (!animate || reduced || hovering) return
      hovering = true
      raf = requestAnimationFrame(loop)
    }
    const leave = () => {
      hovering = false
      cancelAnimationFrame(raf)
    }
    parent?.addEventListener('pointerenter', enter)
    parent?.addEventListener('pointerleave', leave)
    const ro = new ResizeObserver(() => draw())
    ro.observe(el)
    return () => {
      leave()
      ro.disconnect()
      parent?.removeEventListener('pointerenter', enter)
      parent?.removeEventListener('pointerleave', leave)
    }
  }, [data, galaxy, animate, reduced])

  return <canvas ref={canvas} className={className} role="img" aria-label={`${galaxy.name} preview`} />
}
