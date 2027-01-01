import { describe, expect, it } from 'vitest'
import type { Drawing } from '../drawings'
import { findAirspaceConflicts } from './airspace'

const shape = (category: string, points: number[][], extra = {}) => ({ name: category, category, points, ...extra }) as unknown as Drawing
const zone = shape('roz', [[52, 19], [52.01, 19], [52.01, 19.01], [52, 19.01]], { minAlt: 0, maxAlt: 100 })
const path = (extra = {}, lat = 52.005) => shape('uav', [[lat, 18.99], [lat, 19.02]], extra)

describe('dekonflikcja lotów', () => {
  it('wykrywa przecięcie na wspólnym pułapie', () => {
    expect(findAirspaceConflicts([path({ minAlt: 50, maxAlt: 120 }), zone])).toHaveLength(1)
    expect(findAirspaceConflicts([path({ minAlt: 150, maxAlt: 200 }), zone])).toHaveLength(0)
  })

  it('uwzględnia szerokość korytarza', () => {
    // około 55 m na północ od strefy
    expect(findAirspaceConflicts([path({ width: 20 }, 52.0105), zone])).toHaveLength(0)
    expect(findAirspaceConflicts([path({ width: 200 }, 52.0105), zone])).toHaveLength(1)
  })
})
