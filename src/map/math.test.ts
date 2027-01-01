// Leaflet wymaga obiektu window
// @vitest-environment jsdom
import { describe, expect, it } from 'vitest'
import { estimate, lengthOf, withTraverses, type Point } from '../features/fortifications/trenchMath'
import type { Drawing } from '../drawings'
import type { UnitMarker } from '../types'
import { findConflicts } from './conflicts'
import { toMgrs } from './coords'
import { freshness } from './decay'
import { bearing, distance, toMils } from './geo'

describe('geometria', () => {
  it('liczy azymut i tysięczne', () => {
    expect(bearing([52, 19], [53, 19])).toBeCloseTo(0)
    expect(bearing([0, 0], [0, 1])).toBeCloseTo(90)
    expect(toMils(90)).toBe(1600)
    expect(toMils(360)).toBe(0)
  })

  it('stopień szerokości to około 111 km', () => {
    expect(distance([52, 19], [53, 19])).toBeGreaterThan(110_000)
    expect(distance([52, 19], [53, 19])).toBeLessThan(112_000)
  })

  it('przelicza MGRS i pomija obszary polarne', () => {
    expect(toMgrs(52, 19)).toMatch(/^34U[A-Z]{2}\d{10}$/)
    expect(toMgrs(89, 19)).toBe('poza zakresem MGRS')
  })
})

describe('okopy', () => {
  const base: Point[] = [[52, 19], [52.001, 19]]

  it('trawersy wydłużają okop i zachowują końce', () => {
    for (const angle of [60, 90] as const) {
      const trench = withTraverses(base, 7, 2, angle)
      expect(lengthOf(trench)).toBeGreaterThan(lengthOf(base))
      expect(trench[0][0]).toBeCloseTo(52, 6)
      expect(trench[trench.length - 1][0]).toBeCloseTo(52.001, 6)
    }
  })

  it('liczy urobek z przekroju trapezowego', () => {
    // 10 m, głębokość 1 m, dno 1 m, glina: góra 1,5 m, czyli 12,5 m3
    expect(estimate(10, 1, 1, 5, 'clay').volume).toBeCloseTo(12.5)
    expect(estimate(10, 1, 1, 0, 'clay').minutes).toBe(0)
  })
})

describe('alerty', () => {
  const unit = { name: 'Alfa', affiliation: 'friendly', lat: 52, lng: 19 } as UnitMarker
  const zone = { name: 'UXO', category: 'uxo', points: [[51, 18], [53, 18], [53, 20], [51, 20]] } as Drawing

  it('wykrywa własną jednostkę w strefie zagrożenia', () => {
    expect(findConflicts([unit], [zone])).toEqual(['Alfa w strefie: UXO'])
    expect(findConflicts([{ ...unit, lat: 55 }], [zone])).toEqual([])
  })

  it('oznacza stare i błędne daty', () => {
    const now = Date.parse('2026-01-01T12:00:00Z')
    expect(freshness('2026-01-01T11:50:00Z', now).className).toBe('')
    expect(freshness('2026-01-01T11:00:00Z', now).className).toBe('unit-aging')
    expect(freshness('', now).className).toBe('unit-stale')
  })
})
