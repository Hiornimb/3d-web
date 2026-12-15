import { describe, expect, it } from 'vitest'
import { clamp, formatNumber, mulberry32, wrapIndex } from './format'

describe('formatNumber', () => {
  it('adds thousands separators and fixed decimals', () => {
    expect(formatNumber(139820)).toBe('139,820')
    expect(formatNumber(365.25, 2)).toBe('365.25')
    expect(formatNumber(1434.4)).toBe('1,434')
    expect(formatNumber(-233)).toBe('-233')
  })
})

describe('wrapIndex', () => {
  it('wraps in both directions', () => {
    expect(wrapIndex(8, 8)).toBe(0)
    expect(wrapIndex(-1, 8)).toBe(7)
    expect(wrapIndex(3, 8)).toBe(3)
  })
})

describe('clamp', () => {
  it('limits to range', () => {
    expect(clamp(5, 0, 1)).toBe(1)
    expect(clamp(-5, 0, 1)).toBe(0)
  })
})

describe('mulberry32', () => {
  it('is deterministic and in [0, 1)', () => {
    const a = mulberry32(7)
    const b = mulberry32(7)
    for (let i = 0; i < 100; i++) {
      const v = a()
      expect(v).toBe(b())
      expect(v).toBeGreaterThanOrEqual(0)
      expect(v).toBeLessThan(1)
    }
  })
})
