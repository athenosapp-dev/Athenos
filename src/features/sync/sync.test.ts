// Moduły importują Leaflet, który wymaga obiektu window
// @vitest-environment jsdom
import { describe, expect, it } from 'vitest'
import { applyEntries, buildDelta, classify, parseDelta, remember } from './sync'

const KEY = 'athenos_units_v1'
const unit = (name: string) => ({ id: 'u1', name, affiliation: 'friendly', type: 'infantry', lat: 52, lng: 19 })

describe('synchronizacja', () => {
  const first = buildDelta({ [KEY]: [unit('Alfa')] }, {}, 'A')
  const shared = remember({}, first.entries)

  it('eksportuje tylko zmiany', () => {
    expect(buildDelta({ [KEY]: [unit('Alfa')] }, shared, 'A').entries).toHaveLength(0)
    expect(buildDelta({ [KEY]: [unit('Bravo')] }, shared, 'A').entries).toHaveLength(1)
  })

  it('stosuje zmianę, gdy odbiorca ma wspólną wersję', () => {
    const delta = buildDelta({ [KEY]: [unit('Bravo')] }, shared, 'A')
    const result = classify({ [KEY]: [unit('Alfa')] }, shared, delta.entries)
    expect(result.conflicts).toHaveLength(0)
    expect(applyEntries({}, result.apply)[KEY][0].name).toBe('Bravo')
  })

  it('zgłasza równoległe zmiany i usunięcia jako konflikt', () => {
    const delta = buildDelta({ [KEY]: [unit('Bravo')] }, shared, 'A')
    expect(classify({ [KEY]: [unit('Charlie')] }, shared, delta.entries).conflicts).toHaveLength(1)
    expect(classify({ [KEY]: [] }, shared, delta.entries).conflicts).toHaveLength(1)
  })

  it('odrzuca uszkodzone obiekty', () => {
    const bad = { ...first, entries: [{ collection: KEY, item: { id: 'x' }, base: null }] }
    expect(() => parseDelta(JSON.stringify(bad))).toThrow('Nieprawidłowa')
  })
})
