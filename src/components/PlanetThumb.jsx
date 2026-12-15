/** Small CSS-rendered planet used in UI chips (the 3D versions live in the scenes). */
export default function PlanetThumb({ planet, size = 56, className = '' }) {
  const [light, dark] = planet.thumb
  const banded = planet.visual.type === 2
  return (
    <span className={`relative inline-block shrink-0 ${className}`} style={{ width: size, height: size }} aria-hidden="true">
      <span
        className="absolute inset-0 rounded-full"
        style={{
          background: banded
            ? `radial-gradient(circle at 32% 30%, rgba(255,255,255,0.45), transparent 42%), repeating-linear-gradient(172deg, ${light} 0 9%, ${dark} 9% 15%, ${light} 15% 24%)`
            : planet.id === 'earth'
              ? `radial-gradient(circle at 32% 30%, rgba(255,255,255,0.5), transparent 40%), radial-gradient(circle at 62% 58%, #3c7a4c 0 14%, transparent 15%), radial-gradient(circle at 30% 64%, #2f6a43 0 10%, transparent 11%), radial-gradient(circle at 45% 45%, ${light}, ${dark})`
              : `radial-gradient(circle at 32% 30%, ${light}, ${dark} 75%)`,
          boxShadow: `inset -${size * 0.18}px -${size * 0.12}px ${size * 0.3}px rgba(0,0,0,0.85), 0 0 ${size * 0.35}px -${size * 0.1}px ${light}66`,
        }}
      />
      {planet.visual.rings && (
        <span
          className="absolute left-1/2 top-1/2 rounded-[50%] border-2"
          style={{
            width: size * 1.7,
            height: size * 0.42,
            borderColor: `${light}aa`,
            transform: 'translate(-50%, -50%) rotate(-18deg)',
            boxShadow: `0 0 6px ${light}55`,
          }}
        />
      )}
    </span>
  )
}
