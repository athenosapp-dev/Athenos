import { forward } from 'mgrs'

export function toMgrs(lat: number, lng: number): string {
  // MGRS (UTM) nie obejmuje obszarów polarnych
  if (lat < -80 || lat > 84) return 'poza zakresem MGRS'
  return forward([lng, lat], 5)
}

export const formatLatLng = (lat: number, lng: number) => `${lat.toFixed(5)}, ${lng.toFixed(5)}`
