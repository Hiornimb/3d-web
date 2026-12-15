import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, animate, motion, useMotionValue, useTransform } from 'framer-motion'
import { appStore, useAppStore } from '../lib/store'
import { lockScroll } from '../lib/scroll'
import { mulberry32 } from '../lib/format'
import Logo from './Logo'

const SAFETY_TIMEOUT = 15000

export default function Loader() {
  const tasks = useAppStore((s) => s.loadTasks)
  const values = Object.values(tasks)
  const ratio = values.filter(Boolean).length / values.length
  const [forced, setForced] = useState(false)
  const done = ratio >= 1 || forced
  const progress = useMotionValue(0)
  const label = useTransform(progress, (v) => `${Math.round(v)}%`)
  const barScale = useTransform(progress, [0, 100], [0, 1])
  const [visible, setVisible] = useState(true)

  const particles = useMemo(() => {
    const rand = mulberry32(42)
    return Array.from({ length: 36 }, (_, i) => {
      const a = (i / 36) * Math.PI * 2
      return {
        fromX: (rand() - 0.5) * 520,
        fromY: (rand() - 0.5) * 420,
        toX: Math.cos(a) * 78,
        toY: Math.sin(a) * 78,
        delay: rand() * 0.6,
        size: 1 + rand() * 2,
      }
    })
  }, [])

  useEffect(() => {
    const t = setTimeout(() => setForced(true), SAFETY_TIMEOUT)
    return () => clearTimeout(t)
  }, [])

  useEffect(() => {
    const controls = animate(progress, done ? 100 : Math.max(8, ratio * 92), {
      duration: done ? 0.45 : 0.8,
      ease: 'easeOut',
      onComplete: () => {
        if (done) setVisible(false)
      },
    })
    return () => controls.stop()
  }, [ratio, done, progress])

  useEffect(() => {
    lockScroll(visible)
    if (!visible) appStore.set({ loaded: true })
  }, [visible])

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="loader"
          role="status"
          aria-live="polite"
          aria-label="Loading COSMOS"
          className="fixed inset-0 z-[150] grid place-items-center bg-space"
          exit={{ opacity: 0, scale: 1.04, filter: 'blur(8px)' }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,rgba(50,139,255,0.14),transparent_55%)]" />
          <div className="relative flex flex-col items-center">
            <div className="relative grid h-48 w-48 place-items-center">
              {particles.map((p, i) => (
                <motion.span
                  key={i}
                  className="absolute rounded-full bg-[#9cc4ff]"
                  style={{ width: p.size, height: p.size }}
                  initial={{ x: p.fromX, y: p.fromY, opacity: 0 }}
                  animate={{ x: p.toX, y: p.toY, opacity: [0, 1, 0.6] }}
                  transition={{ duration: 1.6, delay: p.delay, ease: [0.22, 1, 0.36, 1] }}
                />
              ))}
              <motion.div
                className="absolute h-40 w-40 rounded-full border border-electric/20"
                animate={{ rotate: 360 }}
                transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
              >
                <span className="absolute -top-1 left-1/2 h-2 w-2 -translate-x-1/2 rounded-full bg-electric shadow-[0_0_12px_#328bff]" />
              </motion.div>
              <div
                className="h-20 w-20 rounded-full shadow-[inset_-14px_-10px_24px_rgba(0,0,0,0.85),0_0_40px_-6px_rgba(50,139,255,0.7)]"
                style={{
                  background:
                    'radial-gradient(circle at 30% 30%, rgba(255,255,255,0.35), transparent 40%), repeating-linear-gradient(100deg, #1d4fb8 0 14%, #2f7a5a 14% 22%, #1b3f99 22% 40%, #3d7f4f 40% 46%, #173a8c 46% 70%, #2e6b4c 70% 76%, #1d4fb8 76% 100%)',
                  backgroundSize: '100% 100%, 200% 100%',
                  animation: 'planet-spin 6s linear infinite',
                }}
              />
            </div>
            <div className="mt-6">
              <Logo />
            </div>
            <motion.span className="mt-5 font-display text-sm tracking-[0.3em] text-white/60 tabular-nums">{label}</motion.span>
            <div className="mt-3 h-px w-48 overflow-hidden bg-white/10">
              <motion.div className="h-full origin-left bg-gradient-to-r from-electric to-cosmic" style={{ scaleX: barScale }} />
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
