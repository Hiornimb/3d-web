import { describe, expect, it } from 'vitest'
import { generateGalaxy, generateNebula, generateStars } from './generators'
import { GALAXIES } from '../data/galaxies'

describe('generateGalaxy', () => {
  it('fills typed buffers of the requested size', () => {
    const g = generateGalaxy({ count: 2000, seed: 3 })
    expect(g.positions).toHaveLength(6000)
    expect(g.colors).toHaveLength(6000)
    expect(g.sizes).toHaveLength(2000)
    expect(g.positions.every(Number.isFinite)).toBe(true)
  })

  it('is deterministic for a seed', () => {
    const a = generateGalaxy({ count: 500, seed: 9 })
    const b = generateGalaxy({ count: 500, seed: 9 })
    expect(Array.from(a.positions)).toEqual(Array.from(b.positions))
  })

  it('keeps most stars within the disc for every featured galaxy', () => {
    for (const { params } of GALAXIES) {
      const g = generateGalaxy({ ...params, count: 3000 })
      let inside = 0
      for (let i = 0; i < g.count; i++) {
        const r = Math.hypot(g.positions[i * 3], g.positions[i * 3 + 2])
        if (r <= params.radius * 1.5) inside++
      }
      expect(inside / g.count).toBeGreaterThan(0.95)
    }
  })
})

describe('generateStars / generateNebula', () => {
  it('places stars on the requested shell', () => {
    const s = generateStars({ count: 1000, inner: 50, outer: 60 })
    for (let i = 0; i < s.count; i++) {
      const r = Math.hypot(s.positions[i * 3], s.positions[i * 3 + 1], s.positions[i * 3 + 2])
      expect(r).toBeGreaterThanOrEqual(49.999)
      expect(r).toBeLessThanOrEqual(60.001)
    }
  })

  it('creates nebula sprites with phases', () => {
    const n = generateNebula({ count: 50 })
    expect(n.phases).toHaveLength(50)
    expect(n.sizes.every((v) => v >= 140)).toBe(true)
  })
})
