import { useEffect, useRef } from 'react'
import { useFinePointer, useReducedMotion } from '../lib/device'

const INTERACTIVE = 'a, button, [role="button"], input, select, textarea, [data-cursor]'

export default function Cursor() {
  const fine = useFinePointer()
  const reduced = useReducedMotion()
  const dot = useRef(null)
  const ring = useRef(null)
  const enabled = fine && !reduced

  useEffect(() => {
    if (!enabled) return
    const html = document.documentElement
    html.classList.add('has-custom-cursor')
    const pos = { x: -100, y: -100 }
    const ringPos = { x: -100, y: -100 }
    let hover = false
    let down = false
    let visible = false
    let raf

    const onMove = (e) => {
      pos.x = e.clientX
      pos.y = e.clientY
      if (!visible) {
        visible = true
        ringPos.x = pos.x
        ringPos.y = pos.y
      }
    }
    const onOver = (e) => {
      hover = Boolean(e.target.closest?.(INTERACTIVE))
    }
    const onDown = () => (down = true)
    const onUp = () => (down = false)
    const onLeave = () => (visible = false)

    const loop = () => {
      ringPos.x += (pos.x - ringPos.x) * 0.18
      ringPos.y += (pos.y - ringPos.y) * 0.18
      const scale = (hover ? 1.9 : 1) * (down ? 0.75 : 1)
      if (dot.current) {
        dot.current.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0) translate(-50%, -50%)`
        dot.current.style.opacity = visible ? (hover ? '0' : '1') : '0'
      }
      if (ring.current) {
        ring.current.style.transform = `translate3d(${ringPos.x}px, ${ringPos.y}px, 0) translate(-50%, -50%) scale(${scale})`
        ring.current.style.opacity = visible ? '1' : '0'
        ring.current.dataset.hover = hover ? 'true' : 'false'
      }
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('pointerover', onOver, { passive: true })
    window.addEventListener('pointerdown', onDown)
    window.addEventListener('pointerup', onUp)
    document.addEventListener('pointerleave', onLeave)
    return () => {
      cancelAnimationFrame(raf)
      html.classList.remove('has-custom-cursor')
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerover', onOver)
      window.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointerup', onUp)
      document.removeEventListener('pointerleave', onLeave)
    }
  }, [enabled])

  if (!enabled) return null
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[200]">
      <div
        ref={ring}
        className="absolute left-0 top-0 h-9 w-9 rounded-full border border-electric/70 opacity-0 shadow-[0_0_18px_-4px_#328bff] transition-[opacity,background-color,border-color] duration-200 data-[hover=true]:border-cosmic/80 data-[hover=true]:bg-electric/10"
      />
      <div ref={dot} className="absolute left-0 top-0 h-1.5 w-1.5 rounded-full bg-white opacity-0 transition-opacity duration-150" />
    </div>
  )
}
