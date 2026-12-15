export function formatNumber(value, decimals = 0) {
  const fixed = Number(value).toFixed(decimals)
  const [int, frac] = fixed.split('.')
  const withCommas = int.replace(/\B(?=(\d{3})+(?!\d))/g, ',')
  return frac ? `${withCommas}.${frac}` : withCommas
}

export function wrapIndex(index, length) {
  return ((index % length) + length) % length
}

export function clamp(v, min, max) {
  return Math.min(max, Math.max(min, v))
}

/** Deterministic PRNG so generated 3D content is identical on every load. */
export function mulberry32(seed) {
  let a = seed >>> 0
  return function rand() {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
