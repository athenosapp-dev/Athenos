import L from 'leaflet'
import { AFFILIATIONS, type Affiliation, type UnitType } from '../types'

const FRAMES: Record<Affiliation, string> = {
  friendly: '<rect x="3" y="9" width="34" height="22"/>',
  hostile: '<path d="M20 2 38 20 20 38 2 20Z"/>',
  neutral: '<rect x="6" y="6" width="28" height="28"/>',
  unknown: '<path d="M12 12C12 0 28 0 28 12C40 12 40 28 28 28C28 40 12 40 12 28C0 28 0 12 12 12Z"/>',
}

const SYMBOLS: Record<UnitType, string> = {
  infantry: '<path d="M11 13 29 27M29 13 11 27"/>',
  armor: '<rect x="11" y="15" width="18" height="10" rx="5"/>',
  artillery: '<circle cx="20" cy="20" r="4" fill="#0F141A"/>',
  uav: '<path d="M9 16 20 24 31 16"/>',
  command: '<path d="M14 29V11H27L23 15.5 27 20H14"/>',
  hazard: '<path d="M20 12V22M20 26V28"/>',
}

export function unitIcon(affiliation: Affiliation, type: UnitType, heading: number) {
  const { color } = AFFILIATIONS[affiliation]
  return L.divIcon({
    className: '',
    iconSize: [40, 40],
    iconAnchor: [20, 20],
    html: `<svg width="40" height="40" viewBox="0 0 40 40" style="overflow:visible">
      <path d="M20 -8 25 1H15Z" fill="${color}" transform="rotate(${Number(heading) || 0} 20 20)"/>
      <g fill="${color}" stroke="#0F141A" stroke-width="2">${FRAMES[affiliation]}</g>
      <g fill="none" stroke="#0F141A" stroke-width="2.5">${SYMBOLS[type]}</g>
    </svg>`,
  })
}
