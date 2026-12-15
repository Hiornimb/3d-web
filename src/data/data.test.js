import { describe, expect, it } from 'vitest'
import { PLANETS, planetById } from './planets'
import { GALAXIES } from './galaxies'
import { MISSIONS } from './missions'

describe('planet data', () => {
  it('lists the eight planets in order from the Sun', () => {
    expect(PLANETS.map((p) => p.id)).toEqual(['mercury', 'venus', 'earth', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune'])
    const distances = PLANETS.map((p) => p.distance.value * (p.distance.unit === 'million km' ? 1 : NaN))
    expect([...distances].sort((a, b) => a - b)).toEqual(distances)
  })

  it('gives every planet the fields the explorer displays', () => {
    for (const p of PLANETS) {
      expect(p.name).toBeTruthy()
      expect(p.description.length).toBeGreaterThan(40)
      for (const key of ['distance', 'diameter', 'orbit']) {
        expect(typeof p[key].value).toBe('number')
        expect(p[key].unit).toBeTruthy()
      }
      expect(p.facts.length).toBeGreaterThanOrEqual(3)
      expect([0, 1, 2]).toContain(p.visual.type)
      expect(p.visual.atmosphere.color).toMatch(/^#[0-9a-f]{6}$/i)
    }
  })

  it('indexes planets by id', () => {
    expect(planetById.saturn.visual.rings).toBeDefined()
  })
})

describe('galaxy and mission data', () => {
  it('has the five featured galaxies with generator params', () => {
    expect(GALAXIES.map((g) => g.name)).toEqual(['Milky Way', 'Andromeda', 'Whirlpool Galaxy', 'Sombrero Galaxy', 'Triangulum Galaxy'])
    for (const g of GALAXIES) {
      expect(g.params.arms).toBeGreaterThan(0)
      expect(g.stats).toHaveLength(3)
    }
  })

  it('has unique mission ids with telemetry', () => {
    const ids = MISSIONS.map((m) => m.id)
    expect(new Set(ids).size).toBe(ids.length)
    for (const m of MISSIONS) expect(m.telemetry).toHaveLength(3)
  })
})
