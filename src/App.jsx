import { useEffect } from 'react'
import Loader from './components/Loader'
import Cursor from './components/Cursor'
import Nav from './components/Nav'
import Hero from './sections/Hero'
import Journey from './sections/Journey'
import PlanetExplorer from './sections/PlanetExplorer'
import Missions from './sections/Missions'
import Galaxies from './sections/Galaxies'
import About from './sections/About'
import Footer from './sections/Footer'
import { appStore, completeLoadTask } from './lib/store'
import { initSmoothScroll } from './lib/scroll'
import { useReducedMotion } from './lib/device'

export default function App() {
  const reduced = useReducedMotion()

  useEffect(() => initSmoothScroll({ reducedMotion: reduced }), [reduced])

  useEffect(() => {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual'
    window.scrollTo(0, 0)
    if (document.fonts?.ready) document.fonts.ready.then(() => completeLoadTask('fonts'))
    else completeLoadTask('fonts')
  }, [])

  useEffect(() => {
    const sections = document.querySelectorAll('[data-section]')
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) appStore.set({ activeSection: e.target.dataset.section })
        })
      },
      { rootMargin: '-50% 0px -50% 0px' },
    )
    sections.forEach((s) => io.observe(s))
    return () => io.disconnect()
  }, [])

  return (
    <>
      <a
        href="#planets"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[300] focus:rounded-full focus:bg-electric focus:px-4 focus:py-2"
      >
        Skip to planet explorer
      </a>
      <Loader />
      <Cursor />
      <Nav />
      <main>
        <Hero />
        <Journey />
        <PlanetExplorer />
        <Missions />
        <Galaxies />
        <About />
      </main>
      <Footer />
    </>
  )
}
