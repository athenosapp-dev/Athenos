import L from 'leaflet'
import type { UnitMarker } from '../types'

export function freshness(lastUpdated: string, now = Date.now()) {
  const minutes = (now - Date.parse(lastUpdated)) / 60_000
  if (minutes < 30) return { label: 'ŚWIEŻE', opacity: 1, className: '' }
  if (minutes <= 120) return { label: 'STARZEJE SIĘ', opacity: 0.7, className: 'unit-aging' }
  // Brak lub błędna data też trafia tutaj
  return { label: 'NIEZAKTUALIZOWANE', opacity: 0.4, className: 'unit-stale' }
}

export function applyDecay(marker: L.Marker, unit: UnitMarker, onConfirm: () => void) {
  const state = freshness(unit.lastUpdated)
  marker.options.icon!.options.className = state.className
  marker.setOpacity(state.opacity)
  const content = document.createElement('div')
  const text = document.createElement('p')
  text.textContent = `${unit.name}: ${state.label}`
  const button = document.createElement('button')
  button.type = 'button'
  button.textContent = 'Potwierdź pozycję'
  button.style.cssText = 'border:1px solid #1b365d;border-radius:4px;padding:6px 10px;cursor:pointer'
  button.onclick = onConfirm
  content.append(text, button)
  marker.bindPopup(content)
}
