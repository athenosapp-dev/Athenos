import L from 'leaflet'
import { useEffect } from 'react'
import type { Point } from '../drawings'
import { bearing, distance, formatDistance, toMils } from '../map/geo'

interface Props {
  map: L.Map | null
  points: Point[]
  onClear: () => void
}

export default function MeasureTool({ map, points, onClear }: Props) {
  useEffect(() => {
    if (!map) return
    const group = L.layerGroup().addTo(map)
    L.polyline(points, { color: '#FFFFFF', weight: 2, dashArray: '6 8', interactive: false }).addTo(group)
    points.forEach((p) => L.circleMarker(p, { radius: 4, color: '#C08A2E', interactive: false }).addTo(group))
    return () => {
      group.remove()
    }
  }, [map, points])

  const total = points.slice(1).reduce((sum, p, i) => sum + distance(points[i], p), 0)
  const last = points.length > 1 ? ([points[points.length - 2], points[points.length - 1]] as const) : null
  const azimuth = last ? bearing(...last) : 0

  return (
    <div className="absolute bottom-20 left-2 z-[1000] rounded border border-navy bg-panel/95 p-2 font-mono text-xs">
      {last ? (
        <>
          <div>Łącznie: {formatDistance(total)}</div>
          <div>Odcinek: {formatDistance(distance(...last))}</div>
          <div>Azymut: {Math.round(azimuth) % 360}° / {toMils(azimuth)} tys.</div>
        </>
      ) : (
        <div>Wskaż co najmniej 2 punkty</div>
      )}
      <button type="button" onClick={onClear} className="mt-1 rounded border border-navy px-2 py-1">Wyczyść</button>
    </div>
  )
}
