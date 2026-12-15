import { useEffect, useRef } from 'react'
import { animate, useInView } from 'framer-motion'
import { formatNumber } from '../lib/format'
import { useReducedMotion } from '../lib/device'

/** Animates between values by writing to the DOM directly (no per-frame re-renders). */
export default function Counter({ value, decimals = 0, duration = 1.3, className }) {
  const ref = useRef(null)
  const from = useRef(0)
  const inView = useInView(ref, { once: true, margin: '-5% 0px' })
  const reduced = useReducedMotion()

  useEffect(() => {
    if (!inView) return
    const controls = animate(from.current, value, {
      duration: reduced ? 0 : duration,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (v) => {
        if (ref.current) ref.current.textContent = formatNumber(v, decimals)
      },
    })
    from.current = value
    return () => controls.stop()
  }, [value, decimals, duration, inView, reduced])

  return (
    <span ref={ref} className={className} aria-label={formatNumber(value, decimals)}>
      {formatNumber(0, decimals)}
    </span>
  )
}
