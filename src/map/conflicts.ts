import { HAZARDS, type Drawing, type Point } from '../drawings'
import type { UnitMarker } from '../types'
import { findAirspaceConflicts } from './airspace'

function inside([lat, lng]: Point, polygon: Point[]) {
  let result = false
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const [latI, lngI] = polygon[i]
    const [latJ, lngJ] = polygon[j]
    if (latI > lat !== latJ > lat && lng < ((lngJ - lngI) * (lat - latI)) / (latJ - latI) + lngI) result = !result
  }
  return result
}

// Sprawdza też ukryte strefy: ukrycie rysunku nie znosi zakazu
export const findConflicts = (units: UnitMarker[], drawings: Drawing[]) => [
  ...findAirspaceConflicts(drawings),
  ...drawings
    .filter((d) => HAZARDS.includes(d.category) && d.points.length > 2)
    .flatMap((zone) =>
      units
        .filter((u) => u.affiliation === 'friendly' && inside([u.lat, u.lng], zone.points))
        .map((u) => `${u.name} w strefie: ${zone.name}`),
    ),
]
