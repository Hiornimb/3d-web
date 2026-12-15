import { Suspense, lazy } from 'react'
import { ArrowLeft } from 'lucide-react'
import Logo from '../components/Logo'

const NotFoundCanvas = lazy(() => import('../three/canvases/NotFoundCanvas'))

export default function NotFound() {
  return (
    <main className="relative grid h-svh place-items-center overflow-hidden bg-space">
      <Suspense fallback={null}>
        <NotFoundCanvas />
      </Suspense>
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(3,7,18,0.2)_0%,rgba(3,7,18,0.85)_70%)]" />
      <a href="/" className="absolute left-5 top-5 md:left-10 md:top-6" aria-label="COSMOS home">
        <Logo />
      </a>
      <div className="relative px-6 text-center">
        <p className="font-display text-sm uppercase tracking-[0.4em] text-[#7fb1ff]">Error 404 · Signal lost</p>
        <h1 className="mt-5 font-display text-[clamp(4rem,16vw,11rem)] font-semibold leading-none tracking-tighter text-gradient">404</h1>
        <p className="mx-auto mt-6 max-w-md text-lg text-white/70">
          This page drifted beyond the edge of the observable universe. Let’s plot a course back home.
        </p>
        <a
          href="/"
          className="neon-border mt-9 inline-flex items-center gap-2 rounded-full bg-midnight/70 px-6 py-3 font-medium backdrop-blur transition hover:shadow-[0_0_30px_-6px_#328bff]"
        >
          <ArrowLeft className="h-4 w-4" /> Return to Earth
        </a>
      </div>
    </main>
  )
}
