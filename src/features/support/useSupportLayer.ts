import L from 'leaflet'
import { useEffect } from 'react'
import { withTraverses } from '../fortifications/trenchMath'
import { isRequests, KINDS } from './model'

const SIGNS = { medevac: ['✚', '#EF4444'], qrf: ['!', '#EAB308'], resupply: ['▣', '#22C55E'] }

export function useSupportLayer(map: L.Map | null) {
  useEffect(() => {
    if (!map) return
    const group = L.layerGroup().addTo(map)
    try {
      const stored: unknown = JSON.parse(localStorage.getItem('athenos_support_v1') ?? '[]')
      if (isRequests(stored)) {
        // Zrealizowane i anulowane wezwania znikają z mapy
        stored
          .filter((r) => r.status !== 'done' && r.status !== 'cancelled')
          .forEach((r) => {
            const [sign, color] = SIGNS[r.kind]
            L.marker([r.lat, r.lng], {
              title: KINDS[r.kind],
              icon: L.divIcon({
                className: '',
                iconSize: [28, 28],
                iconAnchor: [14, 14],
                html: `<div style="width:28px;height:28px;border-radius:50%;background:#fff;border:2px solid ${color};color:${color};font:bold 18px/24px sans-serif;text-align:center">${sign}</div>`,
              }),
            })
              .bindTooltip(KINDS[r.kind])
              .addTo(group)
          })
      }
    } catch {
      // Uszkodzony zapis: mapa działa dalej bez znaczników wezwań
    }
    try {
      // Zapisane projekty okopów widoczne na głównej mapie
      const projects = JSON.parse(localStorage.getItem('athenos_fortifications_v1') ?? '[]')
      for (const p of projects) {
        if (p.points.length < 2) continue
        const label = document.createElement('span')
        label.textContent = `Okop: ${p.name}`
        L.polyline(withTraverses(p.points, p.straight, p.width, p.angle), { color: '#C2A878', weight: 4 }).bindTooltip(label).addTo(group)
      }
    } catch {
      // Uszkodzony zapis: pomijamy okopy
    }
    return () => {
      group.remove()
    }
  }, [map])
}
