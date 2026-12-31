export const AFFILIATIONS = {
  friendly: { label: 'Własne', color: '#3B82F6' },
  hostile: { label: 'Przeciwnik', color: '#EF4444' },
  neutral: { label: 'Neutralne', color: '#22C55E' },
  unknown: { label: 'Nieznane', color: '#EAB308' },
} as const

export const UNIT_TYPES = {
  infantry: 'Piechota',
  armor: 'Pancerne',
  artillery: 'Artyleria',
  uav: 'BSP / dron',
  command: 'Dowództwo',
  hazard: 'Zagrożenie',
} as const

export type Affiliation = keyof typeof AFFILIATIONS
export type UnitType = keyof typeof UNIT_TYPES

export interface UnitMarker {
  id: string
  name: string
  affiliation: Affiliation
  type: UnitType
  lat: number
  lng: number
  mgrs: string
  notes: string
  heading: number
  lastUpdated: string
}
