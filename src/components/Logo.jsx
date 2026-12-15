export default function Logo({ className = '' }) {
  return (
    <span className={`inline-flex items-center gap-3 ${className}`}>
      <svg viewBox="0 0 48 48" className="h-9 w-9" aria-hidden="true">
        <defs>
          <linearGradient id="logo-ring" x1="0" x2="1" y1="0" y2="1">
            <stop offset="0" stopColor="#5aa2ff" />
            <stop offset="1" stopColor="#854bff" />
          </linearGradient>
        </defs>
        <circle cx="24" cy="24" r="10" fill="none" stroke="url(#logo-ring)" strokeWidth="2.2" />
        <ellipse cx="24" cy="24" rx="21" ry="7.5" fill="none" stroke="url(#logo-ring)" strokeWidth="2.2" transform="rotate(-28 24 24)" />
      </svg>
      <span className="font-display text-lg font-medium tracking-[0.32em] text-white">COSMOS</span>
    </span>
  )
}
