import L from 'leaflet'
import { useEffect } from 'react'
import { CATEGORIES, type Drawing, type Point } from '../drawings'
import type { UnitMarker } from '../types'

function arrowHead(map: L.Map, from: Point, to: Point, color: string) {
  // Kąt na ekranie jest taki sam przy każdym przybliżeniu
  const a = map.project(from, 10)
  const b = map.project(to, 10)
  const angle = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI
  return L.marker(to, {
    interactive: false,
    icon: L.divIcon({
      className: '',
      iconSize: [24, 24],
      iconAnchor: [12, 12],
      html: `<svg width="24" height="24" viewBox="0 0 24 24" style="transform:rotate(${angle}deg)"><path d="M24 12 6 3V21Z" fill="${color}"/></svg>`,
    }),
  })
}

export function useDrawingLayer(map: L.Map | null, drawings: Drawing[], units: UnitMarker[]) {
  useEffect(() => {
    if (!map) return
    const group = L.layerGroup().addTo(map)
    drawings
      .filter((d) => d.visible)
      .forEach((d) => {
        const { kind, dash, fill } = CATEGORIES[d.category]
        // Kolor trafia do HTML, więc przyjmujemy tylko zapis #RRGGBB
        const color = /^#[0-9a-f]{6}$/i.test(d.color) ? d.color : CATEGORIES[d.category].color
        const style = { color, dashArray: dash, fillOpacity: fill, weight: 3, interactive: false }
        if (kind === 'polygon') L.polygon(d.points, style).addTo(group)
        else if (kind === 'ring') {
          const unit = units.find((u) => u.id === d.unitId)
          const center: Point = unit ? [unit.lat, unit.lng] : d.points[0]
          L.circle(center, { ...style, radius: d.radius ?? 1000 }).addTo(group)
        } else {
          L.polyline(d.points, { ...style, weight: kind === 'arrow' ? 6 : 3 }).addTo(group)
          if (kind === 'arrow' && d.points.length > 1) {
            arrowHead(map, d.points[d.points.length - 2], d.points[d.points.length - 1], color).addTo(group)
          }
        }
      })
    return () => {
      group.remove()
    }
  }, [map, drawings, units])
}
