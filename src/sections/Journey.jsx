import { Suspense, lazy, useLayoutEffect, useRef } from 'react'
import { ArrowRight } from 'lucide-react'
import MagneticButton from '../components/MagneticButton'
import { gsap } from '../lib/scroll'
import { scrollToTarget } from '../lib/scroll'
import { useReducedMotion } from '../lib/device'

const JourneyCanvas = lazy(() => import('../three/canvases/JourneyCanvas'))

export const CHAPTERS = [
  { id: 'earth', label: 'Earth', title: 'Our Home. Our Beginning.', body: 'A pale blue dot suspended in sunlight — home to every story ever told.' },
  { id: 'mars', label: 'Mars', title: 'A New World Awaits.', body: 'Rust-red plains and ancient riverbeds: the next frontier for human explorers.' },
  { id: 'saturn', label: 'Saturn', title: 'Beauty Beyond Imagination.', body: 'Billions of ice fragments orbiting in harmony across 280,000 kilometres of rings.' },
  { id: 'deep-space', label: 'Deep Space', title: 'Beyond Everything We Know.', body: 'Vast clouds of gas and dust, where new stars are quietly being born.' },
  { id: 'galaxies', label: 'Galaxies', title: 'The Universe Has No Boundaries.', body: 'Hundreds of billions of stars in our galaxy — and perhaps two trillion galaxies beyond.' },
]

const SPACE_BG = { r: 0.001, g: 0.002, b: 0.006 }
const NEBULA_BG = { r: 0.014, g: 0.004, b: 0.032 }

export function createJourneyState() {
  return { cx: 0, cy: 1, cz: 22, tx: 0, ty: 0, tz: 0, ...SPACE_BG, nebula: 0, galaxy: 0 }
}

const TEXT_IN = [0.15, 2.9, 4.7, 6.6, 8.6]
const TEXT_OUT = [1.5, 3.9, 6.0, 7.8, null]

export default function Journey() {
  const section = useRef(null)
  const state = useRef(createJourneyState())
  const reduced = useReducedMotion()

  useLayoutEffect(() => {
    const S = state.current
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        defaults: { ease: 'power2.inOut' },
        scrollTrigger: { trigger: section.current, start: 'top top', end: 'bottom bottom', scrub: reduced ? true : 1.2 },
      })
      // Chapter 1 — approach Earth
      tl.to(S, { cx: 2.6, cy: 0.6, cz: 7.4, duration: 1.6 }, 0)
      // Chapter 2 — swing around Earth and travel to Mars
      tl.to(S, { cx: 7, cy: 3, cz: -12, tx: -6, ty: 1, tz: -70, duration: 0.8, ease: 'power1.in' }, 1.8)
      tl.to(S, { cx: -2.6, cy: 1.8, cz: -62.5, duration: 1.0, ease: 'power2.out' }, 2.6)
      // Chapter 3 — dive through Saturn's rings
      tl.to(S, { cx: 2, cy: 5, cz: -95, tx: 8, ty: -2, tz: -150, duration: 0.6, ease: 'power1.in' }, 4.0)
      tl.to(S, { cx: 20, cy: 7, cz: -122, duration: 0.6, ease: 'none' }, 4.6)
      tl.to(S, { cx: 16, cy: -4.5, cz: -160, duration: 1.0, ease: 'power1.inOut' }, 5.2)
      tl.to(S, { tx: 0, ty: 0, tz: -265, duration: 0.9 }, 5.6)
      // Chapter 4 — nebula
      tl.to(S, { cx: 3, cy: 0, cz: -230, duration: 0.8, ease: 'power1.inOut' }, 6.2)
      tl.to(S, { nebula: 0.55, duration: 0.5 }, 6.2)
      tl.to(S, { ...NEBULA_BG, duration: 0.6 }, 6.4)
      tl.to(S, { cx: -1, cy: 1, cz: -292, tx: 0, ty: -14, tz: -430, duration: 1.2, ease: 'none' }, 7.0)
      // Chapter 5 — galaxy reveal
      tl.to(S, { galaxy: 1, duration: 0.8 }, 7.6)
      tl.to(S, { nebula: 0, ...SPACE_BG, duration: 0.6 }, 8.0)
      tl.to(S, { cx: 0, cy: 34, cz: -338, duration: 1.6 }, 8.2)
      tl.to({}, { duration: 0.2 }, 9.8)

      gsap.utils.toArray('.journey-chapter').forEach((el, i) => {
        tl.fromTo(el, { autoAlpha: 0, y: 50 }, { autoAlpha: 1, y: 0, duration: 0.45, ease: 'power3.out' }, TEXT_IN[i])
        if (TEXT_OUT[i] != null) tl.to(el, { autoAlpha: 0, y: -50, duration: 0.4, ease: 'power2.in' }, TEXT_OUT[i])
      })
      gsap.utils.toArray('.journey-dot').forEach((el, i) => {
        tl.fromTo(el, { opacity: 0.3, scale: 1 }, { opacity: 1, scale: 1.35, duration: 0.3 }, TEXT_IN[i])
        if (TEXT_OUT[i] != null) tl.to(el, { opacity: 0.45, scale: 1, duration: 0.3 }, TEXT_OUT[i] + 0.1)
      })
      tl.fromTo('.journey-progress', { scaleY: 0 }, { scaleY: 1, duration: 10, ease: 'none' }, 0)
    }, section)
    return () => ctx.revert()
  }, [reduced])

  return (
    <section id="journey" data-section="explore" ref={section} className="relative h-[700vh]" aria-label="A cinematic journey through space">
      <div className="sticky top-0 h-svh overflow-hidden">
        <Suspense fallback={null}>
          <JourneyCanvas state={state} />
        </Suspense>
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_45%,rgba(3,7,18,0.75)_100%)]" />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-space to-transparent" />

        <div className="relative mx-auto h-full max-w-[1600px] px-5 md:px-10">
          {CHAPTERS.map((c, i) => (
            <div
              key={c.id}
              className="journey-chapter invisible absolute inset-x-5 bottom-[14vh] max-w-[620px] md:inset-x-10 md:bottom-auto md:top-1/2 md:-translate-y-1/2"
            >
              <p className="font-display text-sm font-medium uppercase tracking-[0.3em] text-[#7fb1ff]">
                {String(i + 1).padStart(2, '0')} — {c.label}
              </p>
              <h2 className="mt-4 font-display text-[clamp(2.4rem,5.6vw,5.2rem)] font-semibold leading-[1.02] tracking-[-0.02em] [text-shadow:0_4px_40px_rgba(3,7,18,0.8)]">
                {c.title}
              </h2>
              <p className="mt-5 max-w-md text-lg leading-relaxed text-white/75 [text-shadow:0_2px_20px_rgba(3,7,18,0.9)]">{c.body}</p>
              {i === CHAPTERS.length - 1 && (
                <MagneticButton
                  onClick={() => scrollToTarget('#planets')}
                  className="neon-border group mt-8 inline-flex items-center gap-2 rounded-full bg-midnight/70 px-6 py-3 font-medium backdrop-blur"
                >
                  Explore the planets
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </MagneticButton>
              )}
            </div>
          ))}

          <ol className="absolute right-5 top-1/2 hidden -translate-y-1/2 md:right-10 md:block" aria-label="Journey chapters">
            <span className="absolute right-[5px] top-2 h-[calc(100%-1rem)] w-px bg-white/10" aria-hidden="true" />
            <span
              className="journey-progress absolute right-[5px] top-2 h-[calc(100%-1rem)] w-px origin-top bg-gradient-to-b from-electric to-cosmic"
              aria-hidden="true"
            />
            {CHAPTERS.map((c) => (
              <li key={c.id} className="relative flex items-center justify-end gap-4 py-4">
                <span className="text-xs uppercase tracking-[0.2em] text-white/50">{c.label}</span>
                <span className="journey-dot h-[11px] w-[11px] rounded-full border border-electric bg-space shadow-[0_0_10px_#328bff]" />
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}
