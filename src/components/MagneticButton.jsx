import { useRef } from 'react'
import { motion, useMotionValue, useSpring } from 'framer-motion'
import { sfx } from '../lib/audio'
import { useFinePointer, useReducedMotion } from '../lib/device'

/** Button/link that leans toward the cursor and plays subtle feedback sounds. */
export default function MagneticButton({ as = 'button', strength = 0.3, className = '', onClick, children, ...props }) {
  const ref = useRef(null)
  const fine = useFinePointer()
  const reduced = useReducedMotion()
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const sx = useSpring(x, { stiffness: 220, damping: 16, mass: 0.4 })
  const sy = useSpring(y, { stiffness: 220, damping: 16, mass: 0.4 })
  const active = fine && !reduced
  const Comp = as === 'a' ? motion.a : motion.button

  return (
    <Comp
      ref={ref}
      style={{ x: sx, y: sy }}
      className={className}
      onPointerMove={(e) => {
        if (!active || !ref.current) return
        const r = ref.current.getBoundingClientRect()
        x.set((e.clientX - (r.left + r.width / 2)) * strength)
        y.set((e.clientY - (r.top + r.height / 2)) * strength)
      }}
      onPointerEnter={() => sfx.hover()}
      onPointerLeave={() => {
        x.set(0)
        y.set(0)
      }}
      onClick={(e) => {
        sfx.click()
        onClick?.(e)
      }}
      whileTap={{ scale: 0.96 }}
      {...(as === 'button' ? { type: 'button' } : {})}
      {...props}
    >
      {children}
    </Comp>
  )
}
