import { CATEGORIES, isDrawings, type Category, type Drawing, type Point } from '../drawings'
import { toMgrs } from '../map/coords'
import { AFFILIATIONS, UNIT_TYPES, type UnitMarker } from '../types'

const lngLat = ([lat, lng]: Point) => [lng, lat]
const xml = (text: string) => text.replace(/[<>&"']/g, (c) => `&#${c.charCodeAt(0)};`)
const ring = (points: Point[]) => [...points, points[0]]

export function toGeoJSON(units: UnitMarker[], drawings: Drawing[]) {
  const features = [
    ...units.map((u) => ({
      type: 'Feature',
      properties: { athenos: 'unit', ...u },
      geometry: { type: 'Point', coordinates: lngLat([u.lat, u.lng]) },
    })),
    ...drawings.map(({ points, ...d }) => {
      const kind = CATEGORIES[d.category].kind
      const geometry =
        kind === 'polygon'
          ? { type: 'Polygon', coordinates: [ring(points).map(lngLat)] }
          : kind === 'ring'
            ? { type: 'Point', coordinates: lngLat(points[0]) }
            : { type: 'LineString', coordinates: points.map(lngLat) }
      return { type: 'Feature', properties: { athenos: 'drawing', ...d }, geometry }
    }),
  ]
  return JSON.stringify({ type: 'FeatureCollection', features }, null, 2)
}

export function toKML(units: UnitMarker[], drawings: Drawing[]) {
  const coords = (points: Point[]) => points.map(([lat, lng]) => `${lng},${lat},0`).join(' ')
  const mark = (name: string, geometry: string) => `<Placemark><name>${xml(name)}</name>${geometry}</Placemark>`
  const items = [
    ...units.map((u) => mark(u.name, `<Point><coordinates>${coords([[u.lat, u.lng]])}</coordinates></Point>`)),
    ...drawings.map((d) => {
      const kind = CATEGORIES[d.category].kind
      if (kind === 'polygon') return mark(d.name, `<Polygon><outerBoundaryIs><LinearRing><coordinates>${coords(ring(d.points))}</coordinates></LinearRing></outerBoundaryIs></Polygon>`)
      // KML nie ma okręgów: zapisujemy sam środek
      if (kind === 'ring') return mark(`${d.name} (środek, promień ${d.radius} m)`, `<Point><coordinates>${coords(d.points)}</coordinates></Point>`)
      return mark(d.name, `<LineString><coordinates>${coords(d.points)}</coordinates></LineString>`)
    }),
  ]
  return `<?xml version="1.0" encoding="UTF-8"?>\n<kml xmlns="http://www.opengis.net/kml/2.2"><Document>\n${items.join('\n')}\n</Document></kml>\n`
}

// Uproszczony Cursor on Target: same jednostki, bez rysunków
export function toCoT(units: UnitMarker[]) {
  const codes = { friendly: 'f', hostile: 'h', neutral: 'n', unknown: 'u' }
  const now = new Date()
  const stale = new Date(now.getTime() + 60 * 60_000)
  const events = units.map(
    (u) =>
      `<event version="2.0" uid="${xml(u.id)}" type="a-${codes[u.affiliation]}-G" how="h-e" time="${xml(u.lastUpdated)}" start="${now.toISOString()}" stale="${stale.toISOString()}"><point lat="${u.lat}" lon="${u.lng}" hae="9999999" ce="9999999" le="9999999"/><detail><contact callsign="${xml(u.name)}"/><remarks>${xml(u.notes)}</remarks></detail></event>`,
  )
  return `<?xml version="1.0" encoding="UTF-8"?>\n<events>\n${events.join('\n')}\n</events>\n`
}

const toPoint = (c: unknown): Point | null =>
  Array.isArray(c) && Number.isFinite(c[0]) && Number.isFinite(c[1]) && Math.abs(c[1]) <= 90 && Math.abs(c[0]) <= 180 ? [c[1], c[0]] : null

export function fromGeoJSON(text: string) {
  const parsed = JSON.parse(text)
  if (parsed?.type !== 'FeatureCollection' || !Array.isArray(parsed.features)) throw new Error('To nie jest FeatureCollection')
  const units: UnitMarker[] = []
  const drawings: Drawing[] = []
  let skipped = 0

  parsed.features.forEach((f: any, i: number) => {
    const p = f?.properties ?? {}
    const g = f?.geometry
    const id = typeof p.id === 'string' ? p.id : `import-${Date.now()}-${i}`
    const name = typeof p.name === 'string' ? p.name : `Import ${i + 1}`
    const raw: unknown[] = g?.type === 'Point' ? [g.coordinates] : g?.type === 'LineString' ? g.coordinates : g?.type === 'Polygon' ? g.coordinates?.[0]?.slice(0, -1) : []
    const points = (Array.isArray(raw) ? raw : []).map(toPoint)
    if (!points.length || points.some((x) => !x)) return skipped++
    const valid = points as Point[]

    if (g.type === 'Point' && CATEGORIES[p.category as Category]?.kind !== 'ring') {
      const [lat, lng] = valid[0]
      units.push({
        id, name, lat, lng, mgrs: toMgrs(lat, lng),
        affiliation: p.affiliation in AFFILIATIONS ? p.affiliation : 'unknown',
        type: p.type in UNIT_TYPES ? p.type : 'infantry',
        notes: typeof p.notes === 'string' ? p.notes : '',
        heading: Number(p.heading) || 0,
        lastUpdated: typeof p.lastUpdated === 'string' ? p.lastUpdated : new Date(0).toISOString(),
      })
    } else {
      const fallback: Category = g.type === 'Polygon' ? 'zone' : g.type === 'LineString' ? 'route' : 'ring'
      const category: Category = p.category in CATEGORIES ? p.category : fallback
      const drawing: Drawing = {
        id, name, category, points: valid, visible: p.visible !== false,
        color: typeof p.color === 'string' ? p.color : CATEGORIES[category].color,
        radius: Number(p.radius) || undefined,
        unitId: typeof p.unitId === 'string' ? p.unitId : undefined,
        width: Number(p.width) || undefined,
        marking: typeof p.marking === 'string' ? p.marking : undefined,
        minAlt: Number.isFinite(p.minAlt) ? p.minAlt : undefined,
        maxAlt: Number.isFinite(p.maxAlt) ? p.maxAlt : undefined,
      }
      if (isDrawings([drawing])) drawings.push(drawing)
      else skipped++
    }
  })
  return { units, drawings, skipped }
}

const appKeys = () => Object.keys(localStorage).filter((k) => k.startsWith('athenos_'))
const snapshot = () => Object.fromEntries(appKeys().map((k) => [k, localStorage.getItem(k)!]))

export const createBackup = () => JSON.stringify({ app: 'ATHENOS', created: new Date().toISOString(), data: snapshot() })

export function restoreBackup(text: string) {
  const parsed = JSON.parse(text)
  const entries = Object.entries(parsed?.data ?? {})
  if (parsed?.app !== 'ATHENOS' || !entries.length || !entries.every(([k, v]) => k.startsWith('athenos_') && typeof v === 'string')) {
    throw new Error('To nie jest backup ATHENOS')
  }
  const previous = snapshot()
  const write = (data: [string, unknown][]) => {
    appKeys().forEach((k) => localStorage.removeItem(k))
    data.forEach(([k, v]) => localStorage.setItem(k, v as string))
  }
  try {
    write(entries)
  } catch (error) {
    // Przy braku miejsca przywracamy poprzedni stan
    write(Object.entries(previous))
    throw error
  }
}
