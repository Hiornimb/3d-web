import { Suspense, lazy, useEffect, useRef } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Move3d, Radio } from 'lucide-react'
import Counter from '../components/Counter'
import Reveal, { SectionHeading } from '../components/Reveal'
import { MISSIONS } from '../data/missions'
import { appStore, useAppStore } from '../lib/store'
import { formatNumber } from '../lib/format'
import { sfx } from '../lib/audio'

const MissionCanvas = lazy(() => import('../three/canvases/MissionCanvas'))

/** Live-looking HUD readouts, updated straight in the DOM. */
function Telemetry() {
  const refs = useRef([])
  useEffect(() => {
    let raf
    const start = performance.now()
    const loop = (now) => {
      const t = (now - start) / 1000
      const values = [
        formatNumber(27580 + Math.sin(t * 0.7) * 42),
        formatNumber(412.6 + Math.sin(t * 0.3) * 1.8, 1),
        `${formatNumber(97.2 + Math.sin(t * 1.3) * 1.4, 1)}%`,
        new Date(t * 1000 + 3_723_000).toISOString().slice(11, 19),
      ]
      values.forEach((v, i) => refs.current[i] && (refs.current[i].textContent = v))
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [])
  const labels = ['Velocity km/h', 'Altitude km', 'Signal', 'Mission clock']
  return (
    <dl className="grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-4">
      {labels.map((l, i) => (
        <div key={l}>
          <dt className="text-[10px] uppercase tracking-[0.2em] text-white/45">{l}</dt>
          <dd ref={(el) => (refs.current[i] = el)} className="mt-1 font-mono text-sm text-[#9cc4ff] tabular-nums" />
        </div>
      ))}
    </dl>
  )
}

export default function Missions() {
  const index = useAppStore((s) => s.missionIndex)
  const mission = MISSIONS[index]

  return (
    <section id="missions" data-section="missions" className="relative py-28 md:py-40">
      <div className="relative mx-auto max-w-[1600px] px-5 md:px-10">
        <SectionHeading eyebrow="Spacecraft & Missions" title={<>Built to go <span className="text-gradient">further</span></>}>
          Meet the CSX-07 Pathfinder, then relive the missions that carried humanity’s curiosity across the solar
          system and beyond.
        </SectionHeading>

        <div className="mt-14 grid gap-6 lg:grid-cols-[1.35fr_1fr]">
          <Reveal className="glass relative h-[58svh] min-h-[420px] overflow-hidden rounded-[28px] md:h-[680px]">
            <div className="absolute inset-0 cursor-grab active:cursor-grabbing" data-cursor>
              <Suspense fallback={null}>
                <MissionCanvas />
              </Suspense>
            </div>
            <div className="hud-corners pointer-events-none absolute inset-4" aria-hidden="true" />
            <div className="pointer-events-none absolute left-1/2 top-1/2 h-40 w-40 -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-electric/15" aria-hidden="true" />
            <div className="pointer-events-none absolute inset-x-8 top-8 flex items-start justify-between">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-white/45">Vessel</p>
                <p className="mt-1 font-display text-lg font-semibold tracking-wide">CSX-07 Pathfinder</p>
              </div>
              <p className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.25em] text-emerald-300/80">
                <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" /> Live
              </p>
            </div>
            <div className="pointer-events-none absolute inset-x-8 bottom-8">
              <Telemetry />
              <p className="mt-4 flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-white/40">
                <Move3d className="h-4 w-4" /> Drag to inspect
              </p>
            </div>
          </Reveal>

          <div className="flex flex-col gap-4">
            <Reveal className="glass rounded-[28px] p-6 md:p-7">
              <AnimatePresence mode="wait">
                <motion.div
                  key={mission.id}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                  aria-live="polite"
                >
                  <div className="flex items-center justify-between text-xs uppercase tracking-[0.2em] text-white/50">
                    <span>
                      {mission.agency} · {mission.year}
                    </span>
                    <span className="flex items-center gap-1.5 text-[#7fb1ff]">
                      <Radio className="h-3.5 w-3.5" /> {mission.status}
                    </span>
                  </div>
                  <h3 className="mt-3 font-display text-3xl font-semibold">{mission.name}</h3>
                  <p className="mt-1 text-sm text-white/55">Destination: {mission.destination}</p>
                  <p className="mt-4 leading-relaxed text-white/75">{mission.summary}</p>
                  <dl className="mt-6 grid grid-cols-3 gap-2.5">
                    {mission.telemetry.map((s) => (
                      <div key={s.label} className="rounded-2xl border border-white/10 bg-white/[0.03] px-3.5 py-3">
                        <dt className="text-[10px] uppercase tracking-[0.16em] text-white/50">{s.label}</dt>
                        <dd className="mt-1">
                          <Counter value={s.value} decimals={s.decimals ?? 0} className="font-display text-lg font-semibold tabular-nums" />
                          <span className="block text-[11px] text-white/50">{s.unit}</span>
                        </dd>
                      </div>
                    ))}
                  </dl>
                </motion.div>
              </AnimatePresence>
            </Reveal>

            <Reveal delay={0.1} as="div">
              <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-2 xl:grid-cols-3" aria-label="Missions">
                {MISSIONS.map((m, i) => (
                  <li key={m.id}>
                    <button
                      type="button"
                      aria-pressed={i === index}
                      onClick={() => {
                        sfx.click()
                        appStore.set({ missionIndex: i })
                      }}
                      onPointerEnter={() => sfx.hover()}
                      className={`w-full rounded-2xl px-4 py-3.5 text-left transition duration-300 ${
                        i === index ? 'neon-border bg-[#0f2457]/70' : 'glass hover:border-electric/40'
                      }`}
                    >
                      <span className="block font-mono text-[11px] text-white/45">{m.year}</span>
                      <span className="mt-0.5 block font-medium">{m.name}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  )
}
