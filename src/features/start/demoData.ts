// Dane w całości fikcyjne (rejon ćwiczebny), tylko do trybu demo
import L from 'leaflet'
import { CATEGORIES, type Category, type Drawing, type Point } from '../../drawings'
import { getSession, ROLES, type Role } from '../../store'
import type { Affiliation, UnitMarker, UnitType } from '../../types'
import { toMgrs } from '../../map/coords'
import { createOperation, sampleOperation } from '../operations/model'
import { emptyReport, withLocation } from '../reports/model'
import { newSoldier } from '../soldierStatus/model'

export const DEMO_CENTER: Point = [53.45, 15.75]
const at = (north: number, east: number): Point => [DEMO_CENTER[0] + north / 1000, DEMO_CENTER[1] + east / 1000]

export function demoData(role: Role) {
  const level = ROLES[role].level
  const now = new Date().toISOString()

  const unit = (min: number, id: string, name: string, affiliation: Affiliation, type: UnitType, point: Point): [number, UnitMarker] => [
    min,
    { id, name, affiliation, type, lat: point[0], lng: point[1], mgrs: toMgrs(...point), notes: 'DEMO', heading: affiliation === 'hostile' ? 270 : 90, lastUpdated: now },
  ]
  const units = [
    unit(1, 'd1', 'Drużyna 1', 'friendly', 'infantry', at(0, -2)),
    unit(1, 'e1', 'Patrol przeciwnika', 'hostile', 'infantry', at(1, 14)),
    unit(2, 'd2', 'Drużyna 2', 'friendly', 'infantry', at(5, -3)),
    unit(3, 'd3', 'Drużyna 3', 'friendly', 'infantry', at(-5, -4)),
    unit(3, 'pl1', 'Dowództwo plutonu', 'friendly', 'command', at(0, -10)),
    unit(3, 'e2', 'BMP przeciwnika', 'hostile', 'armor', at(-4, 24)),
    unit(4, 'pl2', 'Pluton 2', 'friendly', 'infantry', at(14, -8)),
    unit(4, 'uav', 'Dron rozpoznawczy', 'friendly', 'uav', at(3, 6)),
    unit(4, 'kom', 'Dowództwo kompanii', 'friendly', 'command', at(-2, -22)),
    unit(5, 'art', 'Bateria artylerii', 'friendly', 'artillery', at(-14, -45)),
    unit(5, 'czo', 'Pluton czołgów (odwód)', 'friendly', 'armor', at(16, -30)),
    unit(5, 'sztab', 'Sztab', 'friendly', 'command', at(-8, -55)),
    unit(5, 'e3', 'Artyleria przeciwnika', 'hostile', 'artillery', at(8, 55)),
  ].filter(([min]) => min <= level).map(([, u]) => u)

  const drawing = (min: number, id: string, name: string, category: Category, points: Point[]): [number, Drawing] => [
    min,
    { id, name, category, color: CATEGORIES[category].color, visible: true, points },
  ]
  const trench = (north: number): Point[] => [at(north - 2, 0), at(north - 1, 0.8), at(north, -0.2), at(north + 1, 0.8), at(north + 2, 0)]
  const drawings = [
    drawing(1, 't1', 'Okop drużyny 1', 'trench', trench(0)),
    drawing(1, 'm1', 'Pole minowe własne', 'minefieldOwn', [at(-2, 4), at(2, 4), at(2, 7), at(-2, 7)]),
    drawing(2, 't2', 'Okop drużyny 2', 'trench', trench(5)),
    drawing(3, 't3', 'Okop drużyny 3', 'trench', trench(-5)),
    drawing(3, 'pl', 'PL BRZOZA', 'phase', [at(18, 10), at(-18, 10)]),
    drawing(3, 'r1', 'Trasa zaopatrzenia', 'route', [at(-2, -22), at(0, -10), at(0, -2)]),
    drawing(4, 'ax', 'Oś natarcia przeciwnika', 'axis', [at(0, 40), at(0, 12)]),
    drawing(5, 'bd', 'Granica sektora', 'boundary', [at(22, -40), at(22, 30)]),
  ].filter(([min]) => min <= level).map(([, d]) => d)

  const soldiers = ['st. szer. Kowalski', 'szer. Nowak', 'kpr. Wiśniewska', 'szer. Zieliński']
    .slice(0, level === 1 ? 1 : 4)
    .map((name, i) => ({ ...newSoldier(i + 1), id: `s${i}`, name, unitId: 'd1' }))

  const report = {
    ...emptyReport(), id: 'rep1', title: 'Ruch patrolu na wschód od okopów', size: '4 osoby', activity: 'Obserwacja',
    ...withLocation(...at(1, 14)), unit: 'nieznana', equipment: 'broń strzelecka', notes: 'DEMO',
  }

  const operation = { ...sampleOperation(), ...{ codename: 'OPERACJA BRZOZA (DEMO)', status: 'active' as const, linkedUnitIds: units.filter((u) => u.affiliation === 'friendly').map((u) => u.id) } }
  operation.opord = { ...createOperation().opord, 'situation.enemy': 'Patrole i BMP na wschód od PL BRZOZA (fikcja).', 'mission.mission': 'Kompania broni rubieży okopów do H+120.' }

  const project = {
    id: 'f1', name: 'Okop drużyny 1', points: [at(-2, 0), at(2, 0)], straight: 7, width: 2, angle: 90, depth: 1.6, bottom: 0.8, diggers: 8, soil: 'clay', elements: [],
  }

  return {
    athenos_units_v1: units,
    athenos_drawings_v1: drawings,
    athenos_soldiers_v1: soldiers,
    athenos_reports_v1: level >= 2 ? [report] : [],
    athenos_operations_v1: [operation],
    athenos_fortifications_v1: [project],
  }
}

export function seedDemo(role: Role, reset = false) {
  if (reset) Object.keys(localStorage).filter((k) => k.startsWith('athenos_')).forEach((k) => localStorage.removeItem(k))
  if (localStorage.getItem('athenos_seeded_v1')) return
  Object.entries(demoData(role)).forEach(([key, value]) => localStorage.setItem(key, JSON.stringify(value)))
  localStorage.setItem('athenos_seeded_v1', '1')
}

// Mapy startujące z widoku całej Polski pokazują w demo rejon ćwiczeń
L.Map.addInitHook(function (this: L.Map) {
  this.once('load', () =>
    queueMicrotask(() => {
      if (getSession()?.mode === 'demo' && this.getZoom() === 6) this.setView(DEMO_CENTER, 14)
    }),
  )
})
