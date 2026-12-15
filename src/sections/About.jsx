import { ArrowUp } from 'lucide-react'
import Counter from '../components/Counter'
import MagneticButton from '../components/MagneticButton'
import Reveal, { SectionHeading } from '../components/Reveal'
import { scrollToTarget } from '../lib/scroll'

const STATS = [
  { value: 8, label: 'Planets to explore' },
  { value: 5, label: 'Galaxies to discover' },
  { value: 7, label: 'Historic missions' },
  { value: 2, label: 'Trillion galaxies in the observable universe', suffix: ' T' },
]

const CONTROLS = [
  ['Scroll', 'Fly through the cinematic journey'],
  ['← →', 'Switch planets in the explorer'],
  ['Drag', 'Rotate planets, spacecraft and galaxies'],
  ['Esc', 'Close a galaxy view or the menu'],
]

export default function About() {
  return (
    <section id="about" data-section="about" className="relative overflow-hidden py-28 md:py-40">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_20%_20%,rgba(50,139,255,0.1),transparent_55%),radial-gradient(ellipse_at_85%_70%,rgba(133,75,255,0.12),transparent_55%)]" />
      <div className="relative mx-auto max-w-[1600px] px-5 md:px-10">
        <div className="grid gap-14 lg:grid-cols-[1.1fr_1fr] lg:gap-24">
          <div>
            <SectionHeading eyebrow="About COSMOS" title={<>A universe you can <span className="text-gradient">touch</span>.</>}>
              COSMOS is an interactive journey built to make the scale and beauty of space feel personal. Every planet,
              ring, nebula and galaxy here is generated in real time on your device — no pre-rendered images, just light,
              geometry and physics-inspired shaders.
            </SectionHeading>
            <Reveal delay={0.2}>
              <p className="mt-5 max-w-2xl leading-relaxed text-white/55">
                Facts are approximate figures drawn from public NASA and ESA resources. Planet sizes and distances in the
                3D scenes are artistically scaled so every world stays visible.
              </p>
            </Reveal>
            <Reveal delay={0.28}>
              <MagneticButton
                onClick={() => scrollToTarget(0)}
                className="neon-border group mt-10 inline-flex items-center gap-2 rounded-full bg-midnight/70 px-6 py-3 font-medium backdrop-blur"
              >
                Begin again
                <ArrowUp className="h-4 w-4 transition-transform group-hover:-translate-y-0.5" />
              </MagneticButton>
            </Reveal>
          </div>
          <div className="space-y-6">
            <dl className="grid grid-cols-2 gap-4">
              {STATS.map((s, i) => (
                <Reveal key={s.label} delay={0.08 * i} className="glass rounded-3xl p-6">
                  <dd className="font-display text-5xl font-semibold tabular-nums">
                    <Counter value={s.value} />
                    {s.suffix && <span className="text-gradient">{s.suffix}</span>}
                  </dd>
                  <dt className="mt-2 text-sm text-white/55">{s.label}</dt>
                </Reveal>
              ))}
            </dl>
            <Reveal delay={0.2} className="glass rounded-3xl p-6">
              <h3 className="font-display text-lg font-semibold">How to explore</h3>
              <ul className="mt-4 divide-y divide-white/5">
                {CONTROLS.map(([key, desc]) => (
                  <li key={key} className="flex items-center gap-4 py-3 text-sm text-white/70">
                    <kbd className="min-w-16 rounded-lg border border-white/15 bg-white/5 px-2.5 py-1 text-center font-sans text-xs text-white">{key}</kbd>
                    {desc}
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
