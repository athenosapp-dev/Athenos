import { useEffect, useRef, useState } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { forward } from 'mgrs'

const sides = {
  own: { label: 'Swoje', color: '#4da3ff' },
  enemy: { label: 'Przeciwnik', color: '#e5484d' },
  neutral: { label: 'Neutralne', color: '#3fb950' },
}
type Side = keyof typeof sides
type Unit = { id: string; name: string; side: Side; lat: number; lng: number }
const KEY = 'athenos.units'

function load(): Unit[] {
  try {
    const data = JSON.parse(localStorage.getItem(KEY) ?? '[]')
    return Array.isArray(data)
      ? data.filter((u) => u && u.side in sides && Number.isFinite(u.lat) && Number.isFinite(u.lng))
      : []
  } catch {
    return []
  }
}

const tiles = (url: string, attribution: string, maxZoom = 19) => L.tileLayer(url, { attribution, maxZoom })

// MGRS jest zdefiniowany tylko między 80°S a 84°N
const grid = (lat: number, lng: number) => (lat > -80 && lat < 84 ? forward([lng, lat], 5) : 'poza siatką')

export default function MapView() {
  const el = useRef<HTMLDivElement>(null)
  const map = useRef<L.Map>()
  const markers = useRef<L.LayerGroup>()
  const [units, setUnits] = useState(load)
  const [name, setName] = useState('')
  const [side, setSide] = useState<Side>('own')
  const [adding, setAdding] = useState(false)
  const [cursor, setCursor] = useState({ lat: 54.352, lng: 18.646 })

  useEffect(() => {
    const dark = tiles('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', '© OpenStreetMap, © CARTO')
    const sat = tiles('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', '© Esri')
    const topo = tiles('https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png', '© OpenStreetMap, © OpenTopoMap', 17)
    const m = L.map(el.current!, { center: [54.352, 18.646], zoom: 11, layers: [dark] })
    L.control.layers({ Ciemna: dark, Satelita: sat, Topograficzna: topo }).addTo(m)
    L.control.scale({ imperial: false }).addTo(m)
    m.on('mousemove', (e) => setCursor(e.latlng.wrap()))
    m.on('click', (e) => setCursor(e.latlng.wrap()))
    markers.current = L.layerGroup().addTo(m)
    map.current = m
    return () => void m.remove()
  }, [])

  useEffect(() => {
    const m = map.current!
    const add = (e: L.LeafletMouseEvent) => {
      if (!adding) return
      const { lat, lng } = e.latlng.wrap()
      setUnits((u) => [...u, { id: `${Date.now()}`, name: name.trim() || sides[side].label, side, lat, lng }])
      setName('')
      setAdding(false)
    }
    m.on('click', add)
    return () => void m.off('click', add)
  }, [adding, name, side])

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(units))
    } catch {
      /* brak pamięci: dane zostają tylko do zamknięcia karty */
    }
    const group = markers.current!
    group.clearLayers()
    for (const u of units) {
      const icon = L.divIcon({
        className: '',
        iconSize: [18, 18],
        html: `<div style="width:18px;height:18px;border:2px solid #fff;background:${sides[u.side].color}"></div>`,
      })
      const tip = document.createElement('span')
      tip.textContent = u.name
      L.marker([u.lat, u.lng], { icon, draggable: true, title: u.name })
        .bindTooltip(tip)
        .on('dragend', (e) => {
          const { lat, lng } = (e.target as L.Marker).getLatLng().wrap()
          setUnits((all) => all.map((x) => (x.id === u.id ? { ...x, lat, lng } : x)))
        })
        .addTo(group)
    }
  }, [units])

  const field = 'rounded border border-steel bg-base px-2 py-1'
  return (
    <div className="flex h-full flex-col">
      <div className="flex flex-wrap items-center gap-2 border-b border-steel bg-panel p-2 text-sm">
        <input className={field} value={name} onChange={(e) => setName(e.target.value)} placeholder="Nazwa jednostki" aria-label="Nazwa jednostki" />
        <select className={field} value={side} onChange={(e) => setSide(e.target.value as Side)} aria-label="Strona">
          {Object.entries(sides).map(([k, s]) => <option key={k} value={k}>{s.label}</option>)}
        </select>
        <button className="rounded bg-steel px-3 py-1" onClick={() => setAdding(!adding)}>
          {adding ? 'Anuluj' : 'Dodaj na mapie'}
        </button>
        {adding && <span className="text-amber">Kliknij miejsce na mapie.</span>}
      </div>
      <div ref={el} className="relative z-0 min-h-64 flex-1" />
      <p className="bg-panel px-3 py-1 font-mono text-xs">
        {cursor.lat.toFixed(5)}, {cursor.lng.toFixed(5)} | MGRS {grid(cursor.lat, cursor.lng)}
      </p>
      {units.length > 0 && (
        <ul className="max-h-32 overflow-auto bg-panel px-3 text-sm">
          {units.map((u) => (
            <li key={u.id} className="flex justify-between gap-2 py-1">
              <button className="text-left" style={{ color: sides[u.side].color }} onClick={() => map.current!.panTo([u.lat, u.lng])}>
                {u.name} ({sides[u.side].label})
              </button>
              <button className="text-muted" onClick={() => setUnits((all) => all.filter((x) => x.id !== u.id))}>Usuń</button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
