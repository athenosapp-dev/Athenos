import { describe, expect, it } from 'vitest'
import { burnRate, simulate } from './forecast'

const HOUR = 3_600_000

describe('prognoza zapasów', () => {
  it('liczy zużycie i pomija dostawy', () => {
    const readings = [{ t: 0, value: 100 }, { t: HOUR, value: 80 }, { t: 2 * HOUR, value: 100 }, { t: 4 * HOUR, value: 80 }]
    expect(burnRate(readings)).toBe(10)
    expect(burnRate([{ t: 0, value: 100 }, { t: 60_000, value: 50 }])).toBeNull()
  })

  it('wariant pesymistyczny jest nie dłuższy niż bazowy', () => {
    let seed = 1
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
    const result = simulate(100, 10, 2, random)
    expect(result.p90).toBeLessThanOrEqual(result.p50)
    expect(result.p50).toBeGreaterThan(5)
    expect(result.p50).toBeLessThan(15)
    expect(result.delay90).toBeLessThanOrEqual(2)
  })
})
