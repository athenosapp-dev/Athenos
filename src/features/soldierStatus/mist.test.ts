import { describe, expect, it } from 'vitest'
import { buildMist, suggestLines } from './mistGenerator'
import { newSoldier } from './model'

describe('MIST i MEDEVAC', () => {
  const soldier = { ...newSoldier(1), blood: 'A+', tourniquetAt: '2026-01-01T10:15:00Z', injuries: { leftLeg: 'massive' as const } }

  it('zawiera urazy, czas stazy i grupę krwi', () => {
    const text = buildMist(soldier, { mechanism: 'upadek' })
    expect(text).toContain('M: upadek')
    expect(text).toContain('Lewa noga')
    expect(text).toContain('10:15Z')
    expect(text).toContain('A+')
  })

  it('proponuje pilność i transport leżący', () => {
    expect(suggestLines(soldier).l3).toContain('A (pilny)')
    expect(suggestLines(soldier).l5).toContain('L1')
    expect(suggestLines(newSoldier(2)).l3).toContain('D (rutynowy)')
  })
})
