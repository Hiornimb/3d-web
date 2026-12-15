import Logo from '../components/Logo'
import SoundToggle from '../components/SoundToggle'
import { NAV_ITEMS, goToSection } from '../components/Nav'

export default function Footer() {
  return (
    <footer className="relative border-t border-white/5">
      <div className="mx-auto flex max-w-[1600px] flex-col gap-8 px-5 py-12 md:flex-row md:items-center md:justify-between md:px-10">
        <div>
          <Logo />
          <p className="mt-3 text-sm text-white/45">An immersive 3D journey through planets, galaxies and beyond.</p>
        </div>
        <nav aria-label="Footer">
          <ul className="flex flex-wrap gap-x-7 gap-y-3 text-sm text-white/65">
            {NAV_ITEMS.map((item) => (
              <li key={item.id}>
                <a
                  href={item.id === 'explore' ? '#' : `#${item.id}`}
                  onClick={(e) => {
                    e.preventDefault()
                    goToSection(item.id)
                  }}
                  className="transition hover:text-white"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex items-center gap-4 text-sm text-white/45">
          <SoundToggle />
          <span>© {new Date().getFullYear()} COSMOS</span>
        </div>
      </div>
    </footer>
  )
}
