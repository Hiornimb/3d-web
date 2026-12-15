import { mulberry32 } from '../lib/format'

function hexToRgb(hex) {
  const n = parseInt(hex.replace('#', ''), 16)
  // Convert sRGB to linear so additive blending looks right.
  const toLinear = (c) => {
    const v = c / 255
    return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)
  }
  return [toLinear((n >> 16) & 255), toLinear((n >> 8) & 255), toLinear(n & 255)]
}

const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]

/**
 * Spiral / lenticular galaxy particle cloud. Pure + deterministic for testing.
 */
export function generateGalaxy({
  count = 20000,
  radius = 5,
  arms = 3,
  spin = 1,
  randomness = 0.3,
  bar = 0,
  bulge = 1,
  thickness = 0.1,
  inside = '#ffd9a8',
  outside = '#4f7dff',
  seed = 1,
  companion = false,
  ring = false,
} = {}) {
  const rand = mulberry32(seed)
  const gauss = () => {
    let u = 0
    let v = 0
    while (u === 0) u = rand()
    while (v === 0) v = rand()
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v)
  }
  const positions = new Float32Array(count * 3)
  const colors = new Float32Array(count * 3)
  const sizes = new Float32Array(count)
  const cIn = hexToRgb(inside)
  const cOut = hexToRgb(outside)
  const pink = hexToRgb('#ff7ad9')
  const bulgeCount = Math.floor(count * Math.min(0.55, 0.18 * bulge))
  const companionCount = companion ? Math.floor(count * 0.06) : 0

  for (let i = 0; i < count; i++) {
    let x
    let y
    let z
    let t
    if (i < bulgeCount) {
      const r = Math.abs(gauss()) * radius * 0.12 * bulge
      const th = rand() * Math.PI * 2
      const ph = Math.acos(2 * rand() - 1)
      x = r * Math.sin(ph) * Math.cos(th)
      y = r * Math.cos(ph) * 0.65
      z = r * Math.sin(ph) * Math.sin(th)
      t = Math.min(1, r / radius) * 0.4
    } else if (i < bulgeCount + companionCount) {
      const r = Math.abs(gauss()) * radius * 0.08
      const th = rand() * Math.PI * 2
      x = radius * 1.05 + Math.cos(th) * r
      y = gauss() * 0.08
      z = radius * 0.35 + Math.sin(th) * r
      t = 0.15
    } else {
      const r = Math.pow(rand(), ring ? 0.35 : 0.8) * radius
      const arm = ((i % arms) / arms) * Math.PI * 2
      const swirl = r * spin
      const spread = Math.pow(rand(), 2.2) * randomness * (0.4 + r * 0.6)
      const jitter = () => gauss() * spread
      let ang = arm + swirl
      if (bar > 0 && r < bar) ang = arm < Math.PI ? 0 : Math.PI
      x = Math.cos(ang) * r + jitter()
      z = Math.sin(ang) * r + jitter()
      y = gauss() * thickness * (1 - (r / radius) * 0.6)
      t = r / radius
    }
    positions[i * 3] = x
    positions[i * 3 + 1] = y
    positions[i * 3 + 2] = z
    let c = mix(cIn, cOut, Math.min(1, t * 1.1))
    if (t > 0.3 && rand() < 0.035) c = pink
    const brightness = 0.55 + rand() * 0.6
    colors[i * 3] = c[0] * brightness
    colors[i * 3 + 1] = c[1] * brightness
    colors[i * 3 + 2] = c[2] * brightness
    sizes[i] = (rand() < 0.02 ? 3.2 : 1) * (0.5 + rand() * 1.2)
  }
  return { positions, colors, sizes, count }
}

/** Random points on a spherical shell, with per-point color, size and phase. */
export function generateStars({ count = 3000, inner = 60, outer = 140, seed = 7 } = {}) {
  const rand = mulberry32(seed)
  const positions = new Float32Array(count * 3)
  const colors = new Float32Array(count * 3)
  const sizes = new Float32Array(count)
  const phases = new Float32Array(count)
  const palette = [hexToRgb('#ffffff'), hexToRgb('#cfe0ff'), hexToRgb('#ffe9cf'), hexToRgb('#a9c4ff')]
  for (let i = 0; i < count; i++) {
    const r = inner + rand() * (outer - inner)
    const th = rand() * Math.PI * 2
    const ph = Math.acos(2 * rand() - 1)
    positions[i * 3] = r * Math.sin(ph) * Math.cos(th)
    positions[i * 3 + 1] = r * Math.cos(ph)
    positions[i * 3 + 2] = r * Math.sin(ph) * Math.sin(th)
    const c = palette[Math.floor(rand() * palette.length)]
    const b = 0.4 + rand() * 0.9
    colors[i * 3] = c[0] * b
    colors[i * 3 + 1] = c[1] * b
    colors[i * 3 + 2] = c[2] * b
    sizes[i] = rand() < 0.03 ? 3.6 : 1 + rand() * 1.6
    phases[i] = rand() * 100
  }
  return { positions, colors, sizes, phases, count }
}

/** Soft nebula cloud built from large additive sprites. */
export function generateNebula({ count = 120, spread = [30, 14, 20], seed = 3, colors: palette = ['#5c2c91', '#854bff', '#328bff', '#c04bbf'] } = {}) {
  const rand = mulberry32(seed)
  const pal = palette.map(hexToRgb)
  const positions = new Float32Array(count * 3)
  const colors = new Float32Array(count * 3)
  const sizes = new Float32Array(count)
  const phases = new Float32Array(count)
  for (let i = 0; i < count; i++) {
    const g = () => (rand() + rand() + rand() - 1.5) / 1.5
    positions[i * 3] = g() * spread[0]
    positions[i * 3 + 1] = g() * spread[1]
    positions[i * 3 + 2] = g() * spread[2]
    const c = pal[Math.floor(rand() * pal.length)]
    const b = 0.08 + rand() * 0.14
    colors[i * 3] = c[0] * b
    colors[i * 3 + 1] = c[1] * b
    colors[i * 3 + 2] = c[2] * b
    sizes[i] = 140 + rand() * 260
    phases[i] = rand() * 100
  }
  return { positions, colors, sizes, phases, count }
}
