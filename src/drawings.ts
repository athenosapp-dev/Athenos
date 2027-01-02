export const CATEGORIES = {
  zone: { label: 'Strefa operacyjna', kind: 'polygon', color: '#3B82F6', dash: '', fill: 0.15 },
  aoo: { label: 'Obszar operacji', kind: 'polygon', color: '#E2E8F0', dash: '14 8', fill: 0.05 },
  nfz: { label: 'Strefa zakazana (NFZ)', kind: 'polygon', color: '#EF4444', dash: '10 6', fill: 0.2 },
  minefield: { label: 'Pole minowe (nieokreślone)', kind: 'polygon', color: '#EAB308', dash: '2 6', fill: 0.3 },
  minefieldOwn: { label: 'Pole minowe własne', kind: 'polygon', color: '#3B82F6', dash: '2 6', fill: 0.3 },
  minefieldEnemy: { label: 'Pole minowe przeciwnika', kind: 'polygon', color: '#EF4444', dash: '2 6', fill: 0.3 },
  uxo: { label: 'Strefa UXO (niewybuchy)', kind: 'polygon', color: '#F97316', dash: '4 4', fill: 0.35 },
  phase: { label: 'Linia fazowa (PL)', kind: 'line', color: '#C08A2E', dash: '12 6', fill: 0 },
  route: { label: 'Trasa marszu', kind: 'line', color: '#22C55E', dash: '', fill: 0 },
  boundary: { label: 'Granica sektora', kind: 'line', color: '#E2E8F0', dash: '16 6 2 6', fill: 0 },
  corridor: { label: 'Bezpieczne przejście', kind: 'line', color: '#FFFFFF', dash: '3 8', fill: 0 },
  uav: { label: 'Korytarz drona', kind: 'line', color: '#22D3EE', dash: '10 4', fill: 0 },
  roz: { label: 'Strefa ROZ / ACA', kind: 'polygon', color: '#22D3EE', dash: '4 8', fill: 0.15 },
  trench: { label: 'Okop', kind: 'line', color: '#C2A878', dash: '', fill: 0 },
  axis: { label: 'Oś natarcia', kind: 'arrow', color: '#3B82F6', dash: '', fill: 0 },
  ring: { label: 'Okrąg zasięgu', kind: 'ring', color: '#C08A2E', dash: '6 6', fill: 0.05 },
  jamming: { label: 'Zakłócenia', kind: 'ring', color: '#D946EF', dash: '4 4', fill: 0.2 },
  retrans: { label: 'Retransmisja', kind: 'ring', color: '#A855F7', dash: '2 4', fill: 0.05 },
} as const

export const RADII = [500, 1000, 3000, 10000]

export type Category = keyof typeof CATEGORIES
export type DrawingKind = (typeof CATEGORIES)[Category]['kind']
export type Point = [number, number]

export interface Drawing {
  id: string
  name: string
  category: Category
  color: string
  visible: boolean
  points: Point[]
  radius?: number
  unitId?: string
  width?: number
  marking?: string
  minAlt?: number
  maxAlt?: number
}

export const HAZARDS: Category[] = ['nfz', 'minefield', 'minefieldOwn', 'minefieldEnemy', 'uxo']

export const isDrawings = (value: unknown): value is Drawing[] =>
  Array.isArray(value) &&
  value.every(
    (d) =>
      d && typeof d.id === 'string' && typeof d.name === 'string' && d.category in CATEGORIES &&
      Array.isArray(d.points) && d.points.length > 0 &&
      d.points.every((p: unknown) => Array.isArray(p) && Number.isFinite(p[0]) && Number.isFinite(p[1])),
  )
