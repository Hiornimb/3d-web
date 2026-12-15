import { Suspense, lazy, useEffect, useMemo, useRef } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ChevronLeft, ChevronRight, Hand } from 'lucide-react'
import Counter from '../components/Counter'
import PlanetThumb from '../components/PlanetThumb'
import { Eyebrow } from '../components/Reveal'
import { PLANETS } from '../data/planets'
import { appStore, useAppStore } from '../lib/store'
import { wrapIndex } from '../lib/format'
import { sfx } from '../lib/audio'

const ExplorerCanvas = lazy(() => import('../three/canvases/ExplorerCanvas'))

export function selectPlanet(i) {
  appStore.set({ planetIndex: wrapIndex(i, PLANETS.length) })
  sfx.whoosh()
}

function Stat({ label, stat }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3">
      <dt className="text-[11px] uppercase tracking-[0.18em] text-white/50">{label}</dt>
      <dd className="mt-1.5">
        <Counter value={stat.value} decimals={stat.decimals} className="font-display text-xl font-semibold tabular-nums md:text-2xl" />
        <span className="ml-1.5 text-xs text-white/55">{stat.unit}</span>
      </dd>
    </div>
  )
}

export default function PlanetExplorer() {
  const index = useAppStore((s) => s.planetIndex)
  const planet = PLANETS[index]
  const section = useRef(null)
  const inView = useRef(false)
  const drag = useRef(null)
  const spins = useMemo(() => PLANETS.map(() => ({ current: { velocity: 0 } })), [])

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => (inView.current = e.intersectionRatio > 0.4), { threshold: [0, 0.4, 0.8] })
    io.observe(section.current)
    const onKey = (e) => {
      if (!inView.current || e.defaultPrevented || e.target.closest?.('input, textarea, [role="dialog"]')) return
      if (e.key === 'ArrowRight') selectPlanet(appStore.get().planetIndex + 1)
      if (e.key === 'ArrowLeft') selectPlanet(appStore.get().planetIndex - 1)
    }
    window.addEventListener('keydown', onKey)
    return () => {
      io.disconnect()
      window.removeEventListener('keydown', onKey)
    }
  }, [])

  const pointer = {
    onPointerDown: (e) => {
      drag.current = { x: e.clientX, t: performance.now() }
    },
    onPointerMove: (e) => {
      if (!drag.current) return
      const now = performance.now()
      const dx = e.clientX - drag.current.x
      const dt = Math.max(8, now - drag.current.t)
      const spin = spins[appStore.get().planetIndex].current
      spin.velocity = Math.max(-8, Math.min(8, spin.velocity * 0.5 + (dx / dt) * 2.2))
      drag.current = { x: e.clientX, t: now }
    },
    onPointerUp: () => (drag.current = null),
    onPointerLeave: () => (drag.current = null),
  }

  return (
    <section
      id="planets"
      data-section="planets"
      ref={section}
      className="relative overflow-hidden md:h-svh md:min-h-[760px]"
      aria-label="Interactive planet explorer"
    >
      <div className="relative h-[52svh] touch-pan-y md:absolute md:inset-0 md:h-auto" data-cursor {...pointer}>
        <Suspense fallback={null}>
          <ExplorerCanvas index={index} spins={spins} className="absolute inset-0" />
        </Suspense>
        <div className="pointer-events-none absolute inset-0 hidden bg-[linear-gradient(90deg,rgba(3,7,18,0.92)_0%,rgba(3,7,18,0.55)_30%,transparent_55%)] md:block" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-space to-transparent md:h-48" />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-space to-transparent" />
        <p className="pointer-events-none absolute bottom-4 right-5 flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-white/45 md:bottom-36 md:right-10">
          <Hand className="h-4 w-4" /> Drag to rotate
        </p>
      </div>

      <div className="pointer-events-none relative mx-auto flex h-full max-w-[1600px] flex-col px-5 pb-8 md:px-10 md:pb-10 md:pt-28">
        <div className="pointer-events-auto -mt-10 md:mt-0 md:max-w-[480px]">
          <Eyebrow>Planet Explorer</Eyebrow>
          <AnimatePresence mode="wait">
            <motion.div
              key={planet.id}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              aria-live="polite"
            >
              <p className="mt-6 text-sm uppercase tracking-[0.25em] text-[#7fb1ff]">
                {String(index + 1).padStart(2, '0')} / {String(PLANETS.length).padStart(2, '0')} · {planet.tagline}
              </p>
              <h2 className="mt-2 font-display text-5xl font-semibold tracking-tight md:text-7xl">{planet.name}</h2>
              <p className="mt-4 text-[17px] leading-relaxed text-white/70">{planet.description}</p>
              <dl className="mt-6 grid grid-cols-3 gap-2.5">
                <Stat label="From Sun" stat={planet.distance} />
                <Stat label="Diameter" stat={planet.diameter} />
                <Stat label="Orbit" stat={planet.orbit} />
              </dl>
              <ul className="mt-6 space-y-2.5">
                {planet.facts.map((f) => (
                  <li key={f} className="flex gap-3 text-[15px] leading-relaxed text-white/75">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-electric shadow-[0_0_8px_#328bff]" />
                    {f}
                  </li>
                ))}
              </ul>
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="pointer-events-auto mt-8 flex items-center gap-3 md:absolute md:inset-x-10 md:bottom-10 md:mt-0 md:justify-center">
          <button
            type="button"
            onClick={() => selectPlanet(index - 1)}
            className="glass grid h-12 w-12 shrink-0 place-items-center rounded-full transition hover:border-electric/60"
            aria-label="Previous planet"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <div className="glass min-w-0 flex-1 overflow-hidden rounded-[22px] p-1.5 md:flex-none">
            <ul className="flex gap-1 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" role="tablist" aria-label="Planets">
              {PLANETS.map((p, i) => (
                <li key={p.id} role="presentation">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={i === index}
                    onClick={() => i !== index && selectPlanet(i)}
                    onPointerEnter={() => sfx.hover()}
                    className={`flex w-[84px] flex-col items-center gap-2 rounded-2xl px-1.5 pb-2.5 pt-3 transition duration-300 md:w-[96px] ${
                      i === index ? 'neon-border bg-[#0f2457]/70' : 'border border-transparent hover:bg-white/5'
                    }`}
                  >
                    <PlanetThumb planet={p} size={40} />
                    <span className="text-[13px] font-medium">{p.name}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
          <button
            type="button"
            onClick={() => selectPlanet(index + 1)}
            className="glass grid h-12 w-12 shrink-0 place-items-center rounded-full transition hover:border-electric/60"
            aria-label="Next planet"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      </div>
    </section>
  )
}
