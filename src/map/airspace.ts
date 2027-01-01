import type { Drawing, Point } from '../drawings'

// Lokalne metry względem punktu odniesienia
const project = ([lat, lng]: Point, [lat0, lng0]: Point): Point => [(lng - lng0) * 111_320 * Math.cos((lat0 * Math.PI) / 180), (lat - lat0) * 111_320]

const cross = (o: Point, a: Point, b: Point) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])

function toSegment(p: Point, a: Point, b: Point) {
  const dx = b[0] - a[0]
  const dy = b[1] - a[1]
  const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy || 1)))
  return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy)
}

const gap = (a: Point, b: Point, c: Point, d: Point) =>
  cross(a, b, c) * cross(a, b, d) < 0 && cross(c, d, a) * cross(c, d, b) < 0
    ? 0
    : Math.min(toSegment(a, c, d), toSegment(b, c, d), toSegment(c, a, b), toSegment(d, a, b))

function inside([x, y]: Point, polygon: Point[]) {
  let result = false
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const [xi, yi] = polygon[i]
    const [xj, yj] = polygon[j]
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) result = !result
  }
  return result
}

function touches(corridor: Drawing, zone: Drawing) {
  const origin = zone.points[0]
  const path = corridor.points.map((p) => project(p, origin))
  const area = zone.points.map((p) => project(p, origin))
  const buffer = (corridor.width ?? 0) / 2
  return path.some((p) => inside(p, area)) || path.slice(1).some((b, i) => area.some((c, j) => gap(path[i], b, c, area[(j + 1) % area.length]) <= buffer))
}

const overlaps = (a: Drawing, b: Drawing) => (a.minAlt ?? 0) <= (b.maxAlt ?? Infinity) && (b.minAlt ?? 0) <= (a.maxAlt ?? Infinity)

export const findAirspaceConflicts = (drawings: Drawing[]) =>
  drawings
    .filter((c) => c.category === 'uav' && c.points.length > 1)
    .flatMap((corridor) =>
      drawings
        // NFZ obowiązuje na każdym pułapie
        .filter((z) => z.points.length > 2 && (z.category === 'nfz' || (z.category === 'roz' && overlaps(corridor, z))) && touches(corridor, z))
        .map((z) => `${corridor.name} przecina: ${z.name}`),
    )
