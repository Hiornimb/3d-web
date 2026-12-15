import { Suspense, lazy, useRef } from 'react'
import { motion } from 'framer-motion'
import { ArrowDown, ArrowRight, ChevronLeft, ChevronRight, Play } from 'lucide-react'
import MagneticButton from '../components/MagneticButton'
import PlanetThumb from '../components/PlanetThumb'
import GalaxyPreview from '../components/GalaxyPreview'
import TiltCard from '../components/TiltCard'
import { PLANETS, planetById } from '../data/planets'
import { GALAXIES } from '../data/galaxies'
import { appStore, useAppStore } from '../lib/store'
import { scrollToTarget } from '../lib/scroll'
import { sfx } from '../lib/audio'

const HeroCanvas = lazy(() => import('../three/canvases/HeroCanvas'))

const ease = [0.22, 1, 0.36, 1]
const rise = (delay) => ({
  initial: { opacity: 0, y: 36 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 1.1, delay, ease },
})

export function openPlanet(index) {
  appStore.set({ planetIndex: index })
  scrollToTarget('#planets')
}

function PlanetStrip() {
  const strip = useRef(null)
  const index = useAppStore((s) => s.planetIndex)
  const scrollBy = (dir) => {
    sfx.click()
    const el = strip.current
    if (el) el.scrollBy({ left: dir * el.clientWidth * 0.6, behavior: 'smooth' })
  }
  return (
    <div className="flex items-center gap-3 md:gap-5">
      <button
        type="button"
        onClick={() => scrollBy(-1)}
        className="glass hidden h-12 w-12 shrink-0 place-items-center rounded-full transition hover:border-electric/60 sm:grid"
        aria-label="Scroll planets left"
      >
        <ChevronLeft className="h-5 w-5" />
      </button>
      <div className="glass overflow-hidden rounded-[22px] p-1.5">
        <ul ref={strip} className="flex max-w-[calc(100vw-2.5rem)] snap-x gap-1 overflow-x-auto [scrollbar-width:none] sm:max-w-[620px] [&::-webkit-scrollbar]:hidden">
          {PLANETS.map((p, i) => (
            <li key={p.id} className="snap-start">
              <button
                type="button"
                onClick={() => {
                  sfx.click()
                  openPlanet(i)
                }}
                onPointerEnter={() => sfx.hover()}
                aria-label={`Explore ${p.name}`}
                className={`group flex w-[104px] flex-col items-center gap-2.5 rounded-2xl px-2 pb-3 pt-4 transition duration-300 ${
                  i === index ? 'neon-border bg-[#0f2457]/70' : 'border border-transparent hover:bg-white/5'
                }`}
              >
                <PlanetThumb planet={p} size={58} className="transition-transform duration-500 group-hover:scale-110" />
                <span className="text-[15px] font-medium">{p.name}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
      <button
        type="button"
        onClick={() => scrollBy(1)}
        className="glass hidden h-12 w-12 shrink-0 place-items-center rounded-full transition hover:border-electric/60 sm:grid"
        aria-label="Scroll planets right"
      >
        <ChevronRight className="h-5 w-5" />
      </button>
    </div>
  )
}

export default function Hero() {
  const loaded = useAppStore((s) => s.loaded)
  const earth = planetById.earth
  const play = loaded ? 'animate' : 'initial'

  return (
    <section id="explore" data-section="explore" className="relative h-svh min-h-[680px] overflow-hidden" aria-label="Introduction">
      <Suspense fallback={<div className="absolute inset-0 bg-space" />}>
        <HeroCanvas />
      </Suspense>
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,rgba(3,7,18,0.85)_0%,rgba(3,7,18,0.35)_38%,transparent_60%)] max-md:bg-[linear-gradient(180deg,rgba(3,7,18,0.85)_0%,rgba(3,7,18,0.25)_55%,transparent_75%)]" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-space to-transparent" />

      <div className="pointer-events-none relative mx-auto flex h-full max-w-[1600px] flex-col px-5 pt-28 md:px-10 md:pt-[21vh]">
        <div className="pointer-events-auto max-w-[680px]">
          <motion.div {...rise(0.1)} animate={loaded ? rise(0).animate : undefined}>
            <span className="glass inline-flex items-center gap-2.5 rounded-full px-4 py-2 text-[13px] font-semibold uppercase tracking-[0.12em] md:text-sm">
              <span className="h-2 w-2 rounded-full bg-electric shadow-[0_0_10px_#328bff]" />
              <span className="text-[#6aa8ff]">3D Space</span> Exploration
            </span>
          </motion.div>
          <h1 className="mt-6 font-display text-[clamp(3.2rem,7.6vw,7.4rem)] font-semibold leading-[0.95] tracking-[-0.03em]">
            <motion.span className="block" initial={rise(0).initial} animate={play === 'animate' ? rise(0).animate : undefined} transition={rise(0.15).transition}>
              Explore
            </motion.span>
            <motion.span className="block" initial={rise(0).initial} animate={play === 'animate' ? rise(0).animate : undefined} transition={rise(0.28).transition}>
              the <span className="text-gradient">Universe</span>
            </motion.span>
          </h1>
          <motion.p
            className="mt-6 max-w-[440px] text-lg leading-relaxed text-white/80 md:text-[21px]"
            initial={rise(0).initial}
            animate={loaded ? rise(0).animate : undefined}
            transition={rise(0.42).transition}
          >
            An immersive 3D journey through planets, galaxies and beyond.
          </motion.p>
          <motion.div
            className="mt-9 flex flex-wrap items-center gap-6 md:gap-10"
            initial={rise(0).initial}
            animate={loaded ? rise(0).animate : undefined}
            transition={rise(0.55).transition}
          >
            <MagneticButton
              onClick={() => scrollToTarget('#journey')}
              className="group relative inline-flex items-center gap-3.5 rounded-full bg-space/40 px-8 py-4 text-lg font-semibold backdrop-blur [background-clip:padding-box] before:absolute before:inset-0 before:-z-10 before:-m-[1.5px] before:rounded-full before:bg-gradient-to-r before:from-electric before:to-cosmic before:content-[''] after:absolute after:inset-0 after:-z-10 after:rounded-full after:bg-[#050b1f] after:content-[''] hover:shadow-[0_0_34px_-6px_#5b6dff]"
            >
              <Play className="h-5 w-5 fill-white" />
              Begin Exploration
            </MagneticButton>
            <MagneticButton
              onClick={() => scrollToTarget('#about')}
              className="group inline-flex items-center gap-2 text-[17px] text-white/85 transition hover:text-white"
            >
              Learn More
              <ArrowDown className="h-4 w-4 transition-transform duration-300 group-hover:translate-y-1" />
            </MagneticButton>
          </motion.div>
        </div>

        <motion.div
          className="pointer-events-auto absolute right-10 top-[17vh] hidden w-[300px] xl:block"
          initial={{ opacity: 0, x: 40 }}
          animate={loaded ? { opacity: 1, x: 0 } : undefined}
          transition={{ duration: 1.1, delay: 0.7, ease }}
        >
          <TiltCard className="glass rounded-[22px] p-6">
            <div className="flex items-start gap-5">
              <PlanetThumb planet={earth} size={58} />
              <div>
                <p className="font-display text-2xl font-semibold">{earth.name}</p>
                <p className="mt-1 text-sm text-white/60">{earth.tagline}</p>
              </div>
            </div>
            <p className="mt-4 pl-[78px] text-sm leading-relaxed text-white/75">A vibrant world, rich in life and beauty.</p>
            <div className="mt-4 pl-[78px]">
              <MagneticButton
                onClick={() => openPlanet(2)}
                className="group inline-flex items-center gap-3 rounded-full bg-white/10 px-4 py-2 text-sm transition hover:bg-white/15"
              >
                Explore Planet
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </MagneticButton>
            </div>
          </TiltCard>
        </motion.div>

        <motion.div
          className="pointer-events-auto absolute inset-x-0 bottom-6 flex justify-center px-5 md:bottom-8"
          initial={{ opacity: 0, y: 30 }}
          animate={loaded ? { opacity: 1, y: 0 } : undefined}
          transition={{ duration: 1.1, delay: 0.85, ease }}
        >
          <PlanetStrip />
        </motion.div>

        <motion.button
          type="button"
          onClick={() => scrollToTarget('#journey')}
          className="pointer-events-auto absolute bottom-10 left-10 hidden items-center gap-4 text-sm text-white/65 transition hover:text-white 2xl:flex"
          initial={{ opacity: 0 }}
          animate={loaded ? { opacity: 1 } : undefined}
          transition={{ delay: 1.2 }}
        >
          <span className="relative flex h-10 w-6 justify-center rounded-full border-2 border-white/60 pt-2">
            <span className="h-2 w-1 rounded-full bg-white" style={{ animation: 'scroll-dot 1.8s ease-in-out infinite' }} />
          </span>
          Scroll to explore
        </motion.button>

        <motion.div
          className="pointer-events-auto absolute bottom-10 right-10 hidden w-[270px] 2xl:block"
          initial={{ opacity: 0, y: 30, rotate: -6 }}
          animate={loaded ? { opacity: 1, y: 0, rotate: -6 } : undefined}
          transition={{ duration: 1.1, delay: 1, ease }}
        >
          <TiltCard className="neon-border overflow-hidden rounded-[20px] bg-[#0a0f2a]">
            <button type="button" onClick={() => scrollToTarget('#galaxies')} className="block w-full text-left" aria-label="Discover galaxies">
              <GalaxyPreview galaxy={GALAXIES[1]} className="h-[150px] w-full" count={5000} animate />
              <span className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-[#0a0f2a] to-transparent px-5 pb-4 pt-10">
                <span className="font-display text-lg font-semibold italic">Discover Galaxies</span>
                <ArrowRight className="h-5 w-5" />
              </span>
            </button>
          </TiltCard>
        </motion.div>
      </div>
    </section>
  )
}
