import L from 'leaflet'
import type { Point } from '../drawings'

const rad = (deg: number) => (deg * Math.PI) / 180

export function bearing([lat1, lng1]: Point, [lat2, lng2]: Point) {
  const dLng = rad(lng2 - lng1)
  const y = Math.sin(dLng) * Math.cos(rad(lat2))
  const x = Math.cos(rad(lat1)) * Math.sin(rad(lat2)) - Math.sin(rad(lat1)) * Math.cos(rad(lat2)) * Math.cos(dLng)
  return ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360
}

export const toMils = (deg: number) => Math.round((deg * 6400) / 360) % 6400

export const distance = (a: Point, b: Point) => L.latLng(a).distanceTo(b)

export const formatDistance = (m: number) => `${Math.round(m)} m (${(m / 1000).toFixed(2)} km)`
