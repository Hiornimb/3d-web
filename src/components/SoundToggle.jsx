import { Volume2, VolumeX } from 'lucide-react'
import { useAppStore } from '../lib/store'
import { setSoundEnabled } from '../lib/audio'

export default function SoundToggle({ className = '' }) {
  const on = useAppStore((s) => s.soundOn)
  return (
    <button
      type="button"
      onClick={() => setSoundEnabled(!on)}
      aria-pressed={on}
      aria-label={on ? 'Turn ambient sound off' : 'Turn ambient sound on'}
      title={on ? 'Sound on' : 'Sound off'}
      className={`glass group relative grid h-11 w-11 place-items-center rounded-full transition-colors hover:border-electric/50 ${className}`}
    >
      {on ? (
        <span className="flex h-4 items-end gap-[3px]" aria-hidden="true">
          {[0, 1, 2, 3].map((i) => (
            <span
              key={i}
              className="w-[3px] rounded-full bg-electric"
              style={{ height: '100%', animation: `eq 1s ${i * 0.15}s ease-in-out infinite alternate` }}
            />
          ))}
          <Volume2 className="sr-only" />
        </span>
      ) : (
        <VolumeX className="h-[18px] w-[18px] text-white/70 group-hover:text-white" />
      )}
      <style>{`@keyframes eq { from { transform: scaleY(0.25) } to { transform: scaleY(1) } }`}</style>
    </button>
  )
}
