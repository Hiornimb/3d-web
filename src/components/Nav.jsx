import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, Menu, X } from 'lucide-react'
import Logo from './Logo'
import MagneticButton from './MagneticButton'
import SoundToggle from './SoundToggle'
import { useAppStore } from '../lib/store'
import { lockScroll, scrollToTarget } from '../lib/scroll'
import { sfx } from '../lib/audio'

export const NAV_ITEMS = [
  { id: 'explore', label: 'Explore' },
  { id: 'planets', label: 'Planets' },
  { id: 'missions', label: 'Missions' },
  { id: 'galaxies', label: 'Galaxies' },
  { id: 'about', label: 'About' },
]

export function goToSection(id) {
  scrollToTarget(id === 'explore' ? 0 : `#${id}`)
}

export default function Nav() {
  const active = useAppStore((s) => s.activeSection)
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (!open) return
    lockScroll(true)
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => {
      lockScroll(false)
      window.removeEventListener('keydown', onKey)
    }
  }, [open])

  const go = (id) => {
    setOpen(false)
    sfx.click()
    // Let the mobile overlay release scroll before scrolling.
    requestAnimationFrame(() => goToSection(id))
  }

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-[background-color,backdrop-filter] duration-500 ${
          scrolled ? 'bg-space/40 backdrop-blur-md' : ''
        }`}
      >
        <div className="mx-auto flex max-w-[1600px] items-center justify-between gap-4 px-5 py-4 md:px-10 md:py-6">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault()
              go('explore')
            }}
            aria-label="COSMOS — back to top"
            className="shrink-0"
          >
            <Logo />
          </a>

          <nav aria-label="Primary" className="glass hidden rounded-full p-1.5 lg:block">
            <ul className="flex items-center gap-1">
              {NAV_ITEMS.map((item) => {
                const isActive = active === item.id
                return (
                  <li key={item.id}>
                    <a
                      href={item.id === 'explore' ? '#' : `#${item.id}`}
                      aria-current={isActive ? 'true' : undefined}
                      onClick={(e) => {
                        e.preventDefault()
                        go(item.id)
                      }}
                      onPointerEnter={() => sfx.hover()}
                      className={`relative block rounded-full px-6 py-2.5 text-[15px] transition-colors duration-300 ${
                        isActive ? 'text-white' : 'text-white/65 hover:text-white'
                      }`}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="nav-active"
                          className="neon-border absolute inset-0 -z-10 rounded-full bg-gradient-to-b from-[#173a85]/90 to-[#0d1f4d]/90"
                          transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                        />
                      )}
                      {item.label}
                    </a>
                  </li>
                )
              })}
            </ul>
          </nav>

          <div className="flex items-center gap-3">
            <SoundToggle />
            <MagneticButton
              onClick={() => scrollToTarget('#journey')}
              className="neon-border group hidden items-center gap-2 rounded-full bg-midnight/60 px-5 py-2.5 text-[15px] font-medium backdrop-blur md:inline-flex"
            >
              Start Journey
              <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
            </MagneticButton>
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="glass grid h-11 w-11 place-items-center rounded-full lg:hidden"
              aria-label="Open menu"
              aria-expanded={open}
              aria-controls="mobile-menu"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Navigation"
            className="fixed inset-0 z-[60] flex flex-col bg-space/85 px-6 py-5 backdrop-blur-2xl lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div className="flex items-center justify-between">
              <Logo />
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="glass grid h-11 w-11 place-items-center rounded-full"
                aria-label="Close menu"
                autoFocus
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <ul className="mt-14 flex flex-col gap-2">
              {[...NAV_ITEMS, { id: 'journey', label: 'Start Journey' }].map((item, i) => (
                <motion.li
                  key={item.id}
                  initial={{ opacity: 0, x: -24 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.05 * i, ease: [0.22, 1, 0.36, 1] }}
                >
                  <button
                    type="button"
                    onClick={() => go(item.id)}
                    className={`flex w-full items-center justify-between border-b border-white/10 py-4 text-left font-display text-3xl ${
                      active === item.id ? 'text-gradient' : 'text-white/85'
                    }`}
                  >
                    {item.label}
                    <ArrowRight className="h-5 w-5 text-white/40" />
                  </button>
                </motion.li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
