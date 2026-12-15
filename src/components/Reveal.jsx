import { motion } from 'framer-motion'

export default function Reveal({ children, delay = 0, y = 28, className, as = 'div' }) {
  const Comp = motion[as] ?? motion.div
  return (
    <Comp
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-10% 0px' }}
      transition={{ duration: 0.9, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </Comp>
  )
}

export function Eyebrow({ children }) {
  return (
    <span className="glass inline-flex items-center gap-2.5 rounded-full px-4 py-2 text-[13px] font-semibold uppercase tracking-[0.14em] text-white">
      <span className="h-2 w-2 rounded-full bg-electric shadow-[0_0_10px_#328bff]" />
      {children}
    </span>
  )
}

export function SectionHeading({ eyebrow, title, children, align = 'left' }) {
  return (
    <div className={align === 'center' ? 'mx-auto max-w-2xl text-center' : 'max-w-2xl'}>
      <Reveal>
        <Eyebrow>{eyebrow}</Eyebrow>
      </Reveal>
      <Reveal delay={0.08}>
        <h2 className="mt-6 font-display text-4xl font-semibold leading-[1.05] tracking-tight md:text-6xl">{title}</h2>
      </Reveal>
      {children && (
        <Reveal delay={0.16}>
          <p className="mt-5 text-lg leading-relaxed text-white/65">{children}</p>
        </Reveal>
      )}
    </div>
  )
}
