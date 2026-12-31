import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { useEffect, useRef } from 'react'

interface Props {
  lat: number | null
  lng: number | null
  onPick: (lat: number, lng: number) => void
}

export default function LocationPicker({ lat, lng, onPick }: Props) {
  const container = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const valid = lat !== null && lng !== null && Math.abs(lat) <= 90 && Math.abs(lng) <= 180
    const map = L.map(container.current!).setView(valid ? [lat, lng] : [52, 19], valid ? 12 : 5)
    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', { attribution: '&copy; OpenStreetMap &copy; CARTO' }).addTo(map)
    const marker = L.circleMarker(valid ? [lat, lng] : [0, 0], { color: '#C08A2E' })
    if (valid) marker.addTo(map)
    map.on('click', (e) => {
      const at = e.latlng.wrap()
      marker.setLatLng(at).addTo(map)
      onPick(Number(at.lat.toFixed(5)), Number(at.lng.toFixed(5)))
    })
    return () => {
      map.remove()
    }
    // Mapa powstaje raz; kolejne kliknięcia tylko przesuwają znacznik
  }, [])

  return <div ref={container} className="isolate h-64 rounded border border-navy" />
}
