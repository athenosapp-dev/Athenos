import { useState } from 'react'
import { toMgrs } from '../../map/coords'
import type { UnitMarker } from '../../types'

const DIRECTIONS = { 'Północ': 0, 'Północny wschód': 45, Wschód: 90, 'Południowy wschód': 135, Południe: 180, 'Południowy zachód': 225, Zachód: 270, 'Północny zachód': 315 }
const METRES_PER_MINUTE = 67 // marsz ok. 4 km/h

type Orders = Record<string, number>

function read<T>(key: string, fallback: T): T {
  try {
    return JSON.parse(localStorage.getItem(key) ?? 'null') ?? fallback
  } catch {
    return fallback
  }
}

function move(unit: UnitMarker, bearing: number, metres: number): UnitMarker {
  const rad = (bearing * Math.PI) / 180
  const lat = unit.lat + (metres * Math.cos(rad)) / 111_320
  const lng = unit.lng + (metres * Math.sin(rad)) / (111_320 * Math.cos((unit.lat * Math.PI) / 180))
  return { ...unit, lat, lng, mgrs: toMgrs(lat, lng), heading: bearing, lastUpdated: new Date().toISOString() }
}

export default function SimPanel() {
  const [orders, setOrders] = useState<Orders>(() => read('athenos_orders_v1', {}))
  const [minutes, setMinutes] = useState(() => read('athenos_simtime_v1', 0))
  const [selected, setSelected] = useState('')
  const units = read<UnitMarker[]>('athenos_units_v1', [])
  const own = units.filter((u) => u.affiliation === 'friendly')
  const unit = own.find((u) => u.id === selected) ?? own[0]

  const order = (value: string) => {
    const next = { ...orders }
    if (value === '') delete next[unit.id]
    else next[unit.id] = Number(value)
    setOrders(next)
    localStorage.setItem('athenos_orders_v1', JSON.stringify(next))
  }

  const advance = (step: number) => {
    const moved = units.map((u) => {
      if (u.affiliation === 'friendly') return u.id in orders ? move(u, orders[u.id], step * METRES_PER_MINUTE) : u
      if (u.affiliation === 'hostile') return move(u, ((u.heading ?? 180) + Math.random() * 60 - 30 + 360) % 360, step * METRES_PER_MINUTE * 0.5)
      return u
    })
    localStorage.setItem('athenos_units_v1', JSON.stringify(moved))
    localStorage.setItem('athenos_simtime_v1', JSON.stringify(minutes + step))
    setMinutes(minutes + step)
    window.dispatchEvent(new Event('athenos:refresh'))
  }

  const clear = () => {
    if (!window.confirm('Wyczyścić jednostki i rysunki w demo?')) return
    for (const key of ['athenos_units_v1', 'athenos_drawings_v1', 'athenos_history_log_v1']) localStorage.setItem(key, '[]')
    localStorage.setItem('athenos_orders_v1', '{}')
    setOrders({})
    window.dispatchEvent(new Event('athenos:refresh'))
  }

  const button = 'rounded border border-navy px-3 py-2'

  return (
    <details className="shrink-0 border-b border-navy bg-panel p-2 text-sm">
      <summary>Symulacja demo: +{minutes} min</summary>
      <div className="mt-2 flex flex-wrap gap-2">
        {unit && (
          <>
            <select aria-label="Jednostka" className={`${button} min-w-0 bg-panel`} value={unit.id} onChange={(e) => setSelected(e.target.value)}>
              {own.map((u) => (
                <option key={u.id} value={u.id}>{u.name}</option>
              ))}
            </select>
            <select aria-label="Rozkaz" className={`${button} min-w-0 bg-panel`} value={orders[unit.id] ?? ''} onChange={(e) => order(e.target.value)}>
              <option value="">Stój</option>
              {Object.entries(DIRECTIONS).map(([label, bearing]) => (
                <option key={bearing} value={bearing}>Marsz: {label}</option>
              ))}
            </select>
          </>
        )}
        {[1, 5, 30].map((step) => (
          <button key={step} type="button" className={button} onClick={() => advance(step)}>+{step} min</button>
        ))}
        <button type="button" className={button} onClick={clear}>Puste demo</button>
      </div>
    </details>
  )
}
