import { useEffect, useState } from 'react'

const mq = (q) => (typeof window !== 'undefined' && window.matchMedia ? window.matchMedia(q) : null)

export function getQuality() {
  const small = mq('(max-width: 768px)')?.matches ?? false
  const coarse = mq('(pointer: coarse)')?.matches ?? false
  const reducedMotion = mq('(prefers-reduced-motion: reduce)')?.matches ?? false
  const cores = typeof navigator !== 'undefined' ? navigator.hardwareConcurrency || 4 : 4
  const isMobile = small || coarse
  return {
    isMobile,
    reducedMotion,
    low: isMobile || cores <= 4,
    maxDpr: isMobile ? 1.5 : 2,
  }
}

export function useMediaQuery(query) {
  const [matches, setMatches] = useState(() => mq(query)?.matches ?? false)
  useEffect(() => {
    const m = mq(query)
    if (!m) return
    const onChange = () => setMatches(m.matches)
    m.addEventListener('change', onChange)
    return () => m.removeEventListener('change', onChange)
  }, [query])
  return matches
}

export const useIsMobile = () => useMediaQuery('(max-width: 768px)')
export const useReducedMotion = () => useMediaQuery('(prefers-reduced-motion: reduce)')
export const useFinePointer = () => useMediaQuery('(hover: hover) and (pointer: fine)')
