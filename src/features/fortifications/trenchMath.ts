export type Point = [number, number]

export const SOILS = {
  sand: { label: 'Piasek', slope: 0.5, rate: 0.8 },
  clay: { label: 'Glina', slope: 0.25, rate: 0.6 },
  hard: { label: 'Ziemia twarda', slope: 0.15, rate: 0.4 },
} as const

export type Soil = keyof typeof SOILS

const M_PER_DEG = 111_320

// Lokalne przybliżenie płaskie, wystarczające dla odcinków do kilku kilometrów
const toXY = ([lat, lng]: Point, [lat0, lng0]: Point): Point => [
  (lng - lng0) * M_PER_DEG * Math.cos((lat0 * Math.PI) / 180),
  (lat - lat0) * M_PER_DEG,
]
const toLatLng = ([x, y]: Point, [lat0, lng0]: Point): Point => [
  lat0 + y / M_PER_DEG,
  lng0 + x / (M_PER_DEG * Math.cos((lat0 * Math.PI) / 180)),
]

export function withTraverses(base: Point[], straight: number, width: number, angle: 60 | 90): Point[] {
  if (base.length < 2 || straight < 1 || width <= 0) return base
  const origin = base[0]
  const xy = base.map((p) => toXY(p, origin))
  const along = angle === 90 ? 0 : width / Math.tan((angle * Math.PI) / 180)
  const result: Point[] = [xy[0]]

  for (let i = 1; i < xy.length; i++) {
    const [ax, ay] = xy[i - 1]
    const [bx, by] = xy[i]
    const length = Math.hypot(bx - ax, by - ay)
    if (!length) continue
    const ux = (bx - ax) / length
    const uy = (by - ay) / length
    const at = (s: number, off: number): Point => [ax + ux * s - uy * off, ay + uy * s + ux * off]
    let s = 0
    let off = 0
    while (length - s > straight + along + 1) {
      s += straight
      result.push(at(s, off))
      off = off ? 0 : width
      s += along
      result.push(at(s, off))
    }
    if (off) result.push(at(length, off))
    result.push([bx, by])
  }
  return result.map((p) => toLatLng(p, origin))
}

export function lengthOf(points: Point[]) {
  if (points.length < 2) return 0
  const xy = points.map((p) => toXY(p, points[0]))
  return xy.slice(1).reduce((sum, [x, y], i) => sum + Math.hypot(x - xy[i][0], y - xy[i][1]), 0)
}

export function estimate(length: number, depth: number, bottom: number, diggers: number, soil: Soil) {
  const { slope, rate } = SOILS[soil]
  const top = bottom + 2 * depth * slope
  const volume = length * ((bottom + top) / 2) * depth
  return {
    top,
    volume,
    // Przedpiersie z jednej strony: 3 warstwy worków o długości 0,5 m
    sandbags: Math.ceil(length / 0.5) * 3,
    // Stojaki umocnienia co 1,5 m na obu ścianach
    beams: Math.ceil(length / 1.5) * 2,
    minutes: diggers > 0 ? Math.round((volume / (diggers * rate)) * 60) : 0,
  }
}

export function snap(point: Point, line: Point[]): Point {
  const xy = line.map((p) => toXY(p, point))
  let best: Point = xy[0]
  for (let i = 1; i < xy.length; i++) {
    const [ax, ay] = xy[i - 1]
    const dx = xy[i][0] - ax
    const dy = xy[i][1] - ay
    const t = Math.max(0, Math.min(1, -(ax * dx + ay * dy) / (dx * dx + dy * dy || 1)))
    const candidate: Point = [ax + t * dx, ay + t * dy]
    if (Math.hypot(...candidate) < Math.hypot(...best)) best = candidate
  }
  return toLatLng(best, point)
}
