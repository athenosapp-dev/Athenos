import L from 'leaflet'
import { useEffect } from 'react'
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
    return () => {
      group.remove()
    }
  }, [map])
}
