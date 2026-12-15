import { Suspense, lazy, useEffect, useRef } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, ChevronLeft, ChevronRight, Move3d, X } from 'lucide-react'
import Counter from '../components/Counter'
import GalaxyPreview from '../components/GalaxyPreview'
import MagneticButton from '../components/MagneticButton'
import Reveal, { SectionHeading } from '../components/Reveal'
import TiltCard from '../components/TiltCard'
import { GALAXIES } from '../data/galaxies'
import { appStore, useAppStore } from '../lib/store'
import { lockScroll } from '../lib/scroll'
import { wrapIndex } from '../lib/format'
import { sfx } from '../lib/audio'

const GalaxyCanvas = lazy(() => import('../three/canvases/GalaxyCanvas'))

const openGalaxy = (id) => {
  sfx.whoosh()
  appStore.set({ galaxyId: id })
}

function GalaxyModal() {
  const id = useAppStore((s) => s.galaxyId)
  const index = GALAXIES.findIndex((g) => g.id === id)
  const galaxy = GALAXIES[index]
  const closeBtn = useRef(null)
  const opener = useRef(null)
  const wasOpen = useRef(false)

  useEffect(() => {
    if (!galaxy) return
    if (!wasOpen.current) opener.current = document.activeElement
    wasOpen.current = true
    lockScroll(true)
    const t = setTimeout(() => closeBtn.current?.focus(), 50)
    const onKey = (e) => {
      if (e.key === 'Escape') appStore.set({ galaxyId: null })
      if (e.key === 'ArrowRight') openGalaxy(GALAXIES[wrapIndex(index + 1, GALAXIES.length)].id)
      if (e.key === 'ArrowLeft') openGalaxy(GALAXIES[wrapIndex(index - 1, GALAXIES.length)].id)
    }
    window.addEventListener('keydown', onKey)
    return () => {
      clearTimeout(t)
      window.removeEventListener('keydown', onKey)
    }
  }, [galaxy, index])

  useEffect(() => {
    if (galaxy || !wasOpen.current) return
    wasOpen.current = false
    lockScroll(false)
    opener.current?.focus?.({ preventScroll: true })
  }, [galaxy])

  return (
    <AnimatePresence>
      {galaxy && (
        <motion.div
          key="galaxy-modal"
          role="dialog"
          aria-modal="true"
          aria-labelledby="galaxy-title"
          data-lenis-prevent
          className="fixed inset-0 z-[80] bg-space"
          initial={{ opacity: 0, clipPath: 'circle(0% at 50% 50%)' }}
          animate={{ opacity: 1, clipPath: 'circle(150% at 50% 50%)' }}
          exit={{ opacity: 0, clipPath: 'circle(0% at 50% 50%)' }}
          transition={{ duration: 0.9, ease: [0.65, 0, 0.35, 1] }}
        >
          <Suspense fallback={null}>
            <GalaxyCanvas key={galaxy.id} galaxy={galaxy} />
          </Suspense>
          <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(0deg,rgba(3,7,18,0.9)_0%,transparent_45%)]" />
          <button
            ref={closeBtn}
            type="button"
            onClick={() => {
              sfx.click()
              appStore.set({ galaxyId: null })
            }}
            className="glass absolute right-5 top-5 grid h-12 w-12 place-items-center rounded-full transition hover:border-electric/60 md:right-10 md:top-8"
            aria-label="Close galaxy view"
          >
            <X className="h-5 w-5" />
          </button>
          <p className="pointer-events-none absolute left-5 top-7 flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-white/50 md:left-10 md:top-11">
            <Move3d className="h-4 w-4" /> Drag to orbit · Scroll to zoom
          </p>
          <AnimatePresence mode="wait">
            <motion.div
              key={galaxy.id}
              className="absolute inset-x-5 bottom-6 md:inset-x-10 md:bottom-10 md:max-w-xl"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0, transition: { delay: 0.5, duration: 0.8, ease: [0.22, 1, 0.36, 1] } }}
              exit={{ opacity: 0, y: 20 }}
            >
              <p className="text-sm uppercase tracking-[0.25em] text-[#7fb1ff]">{galaxy.type}</p>
              <h3 id="galaxy-title" className="mt-2 font-display text-4xl font-semibold tracking-tight md:text-6xl">
                {galaxy.name}
              </h3>
              <p className="mt-4 leading-relaxed text-white/75">{galaxy.detail}</p>
              <dl className="mt-6 grid grid-cols-3 gap-2.5">
                {galaxy.stats.map((s) => (
                  <div key={s.label} className="glass rounded-2xl px-4 py-3">
                    <dt className="text-[11px] uppercase tracking-[0.18em] text-white/50">{s.label}</dt>
                    <dd className="mt-1.5">
                      <Counter value={s.value} decimals={s.value % 1 ? 2 : 0} className="font-display text-xl font-semibold tabular-nums" />
                      <span className="ml-1.5 text-xs text-white/55">{s.unit}</span>
                    </dd>
                  </div>
                ))}
              </dl>
              <div className="mt-6 flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => openGalaxy(GALAXIES[wrapIndex(index - 1, GALAXIES.length)].id)}
                  className="glass grid h-11 w-11 place-items-center rounded-full transition hover:border-electric/60"
                  aria-label="Previous galaxy"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={() => openGalaxy(GALAXIES[wrapIndex(index + 1, GALAXIES.length)].id)}
                  className="glass inline-flex h-11 items-center gap-2 rounded-full px-5 text-sm transition hover:border-electric/60"
                >
                  Next: {GALAXIES[wrapIndex(index + 1, GALAXIES.length)].name}
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </motion.div>
          </AnimatePresence>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export default function Galaxies() {
  return (
    <section id="galaxies" data-section="galaxies" className="relative py-28 md:py-40">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_70%_0%,rgba(92,44,145,0.25),transparent_60%)]" />
      <div className="relative mx-auto max-w-[1600px] px-5 md:px-10">
        <SectionHeading eyebrow="Galaxy Explorer" title={<>Islands of <span className="text-gradient">billions</span> of stars</>}>
          Five remarkable galaxies, each generated as a living 3D star system. Open one to fly in and orbit it.
        </SectionHeading>

        <ul className="mt-14 grid gap-5 md:grid-cols-6">
          {GALAXIES.map((g, i) => (
            <Reveal as="li" key={g.id} delay={0.06 * i} className={i < 2 ? 'md:col-span-3' : 'md:col-span-2'}>
              <TiltCard
                data-galaxy-card
                className="glass group h-full overflow-hidden rounded-[26px] transition-colors duration-500 hover:border-electric/40"
                max={5}
              >
                <div className="relative overflow-hidden bg-[radial-gradient(ellipse_at_center,#0d1433_0%,#050816_70%)]">
                  <GalaxyPreview
                    galaxy={g}
                    animate
                    count={i < 2 ? 9000 : 6500}
                    className={`w-full transition-transform duration-[1.2s] ease-out group-hover:scale-110 ${i < 2 ? 'h-72 md:h-80' : 'h-60'}`}
                  />
                  <span className="absolute left-5 top-5 rounded-full bg-black/40 px-3 py-1 text-xs uppercase tracking-[0.18em] text-white/70 backdrop-blur">
                    {g.type}
                  </span>
                </div>
                <div className="p-6">
                  <h3 className="font-display text-2xl font-semibold">{g.name}</h3>
                  <p className="mt-2 text-[15px] leading-relaxed text-white/65">{g.description}</p>
                  <MagneticButton
                    onClick={() => openGalaxy(g.id)}
                    className="neon-border mt-5 inline-flex items-center gap-2 rounded-full bg-midnight/60 px-5 py-2.5 text-sm font-medium"
                    aria-label={`Discover ${g.name}`}
                  >
                    Discover
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </MagneticButton>
                </div>
              </TiltCard>
            </Reveal>
          ))}
        </ul>
      </div>
      <GalaxyModal />
    </section>
  )
}
