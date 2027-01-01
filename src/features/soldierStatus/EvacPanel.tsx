import { useEffect, useState } from 'react'
import { isDrawings, type Drawing, type Point } from '../../drawings'
import { useLocalStorage } from '../../hooks/useLocalStorage'
import { findAirspaceConflicts } from '../../map/airspace'
import { distance, formatDistance } from '../../map/geo'
import type { UnitMarker } from '../../types'
import LocationPicker from '../reports/LocationPicker'
import { buildMist, suggestLines, type MistInput } from './mistGenerator'
import { isSoldiers, type Soldier } from './model'

interface Ccp {
  id: string
  name: string
  lat: number
  lng: number
}

const field = 'mt-1 w-full min-w-0 rounded border border-navy bg-base p-2 text-sm'
const button = 'rounded border border-navy px-3 py-2 text-sm'
const FIELDS = { mechanism: 'M – mechanizm urazu', signs: 'S – objawy (tętno, oddech, przytomność)', treatment: 'T – pozostałe zabiegi' } as const
const HAZARDS = ['minefield', 'minefieldOwn', 'minefieldEnemy', 'uxo']

const isCcps = (value: unknown): value is Ccp[] => Array.isArray(value) && value.every((c) => c && typeof c.id === 'string' && Number.isFinite(c.lat) && Number.isFinite(c.lng))
const isInputs = (value: unknown): value is Record<string, Partial<MistInput>> => typeof value === 'object' && value !== null && !Array.isArray(value)

function read(key: string): any[] {
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(key) ?? '[]')
    return Array.isArray(stored) ? stored : []
  } catch {
    return []
  }
}

// Linia prosta z zapasem 25 m na stronę; strefy zagrożeń traktujemy jak zakazane
const blockedBy = (from: Point, to: Point, hazards: Drawing[]) =>
  findAirspaceConflicts([
    { id: 'route', name: 'Trasa', category: 'uav', color: '', visible: true, points: [from, to], width: 50 },
    ...hazards.map((h) => ({ ...h, category: 'nfz' as const })),
  ])

export default function EvacPanel() {
  const [ccps, setCcps] = useLocalStorage<Ccp[]>('athenos_ccp_v1', [], isCcps)
  const [inputs, setInputs] = useLocalStorage<Record<string, Partial<MistInput>>>('athenos_mist_v1', {}, isInputs)
  const [selected, setSelected] = useState('')
  const [speed, setSpeed] = useState(4)
  const [name, setName] = useState('')
  const [at, setAt] = useState<Point | null>(null)
  const [message, setMessage] = useState('')
  const [, setTick] = useState(0)

  // Profile edytuje panel wyżej, więc odczytujemy je na bieżąco
  useEffect(() => {
    const timer = setInterval(() => setTick((t) => t + 1), 1000)
    return () => clearInterval(timer)
  }, [])

  const stored = read('athenos_soldiers_v1')
  const soldiers: Soldier[] = isSoldiers(stored) ? stored : []
  const soldier = soldiers.find((s) => s.id === selected) ?? soldiers[0]
  if (!soldier) return null

  const unit: UnitMarker | undefined = read('athenos_units_v1').find((u) => u?.id === soldier.unitId)
  const drawings = read('athenos_drawings_v1')
  const hazards: Drawing[] = isDrawings(drawings) ? drawings.filter((d) => HAZARDS.includes(d.category)) : []
  const input = inputs[soldier.id] ?? {}
  const mist = buildMist(soldier, input)
  const from: Point | null = unit ? [unit.lat, unit.lng] : null
  const routes = from
    ? ccps
        .map((ccp) => ({ ccp, meters: distance(from, [ccp.lat, ccp.lng]), blocked: blockedBy(from, [ccp.lat, ccp.lng], hazards) }))
        .sort((a, b) => a.blocked.length - b.blocked.length || a.meters - b.meters)
    : []

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(mist)
      setMessage('Skopiowano')
    } catch {
      setMessage('Nie udało się skopiować')
    }
  }

  const toMedevac = () => {
    if (!unit) return setMessage('Przypisz żołnierzowi jednostkę z mapy, aby uzupełnić linię 1')
    const prefill = {
      kind: 'medevac',
      lat: unit.lat,
      lng: unit.lng,
      fields: { ...suggestLines(soldier), l9: `Sprawdź skażenia i teren. Stref minowych/UXO na mapie: ${hazards.length}` },
    }
    sessionStorage.setItem('athenos_resupply_prefill', JSON.stringify(prefill))
    location.hash = 'support'
  }

  return (
    <section className="mx-auto max-w-4xl space-y-3 p-4">
      <h2 className="font-semibold">Ewakuacja: MIST i punkty zbiórki</h2>
      <label className="block text-sm">Ranny
        <select className={field} value={soldier.id} onChange={(e) => { setSelected(e.target.value); setMessage('') }}>
          {soldiers.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
      </label>
      {Object.entries(FIELDS).map(([key, label]) => (
        <label key={key} className="block text-sm">
          {label}
          <input className={field} value={input[key as keyof MistInput] ?? ''} onChange={(e) => setInputs((all) => ({ ...all, [soldier.id]: { ...input, [key]: e.target.value } }))} />
        </label>
      ))}
      <pre className="rounded border border-navy bg-panel p-3 text-xs whitespace-pre-wrap">{mist}</pre>
      <div className="flex flex-wrap gap-2">
        <button type="button" className={button} onClick={() => void copy()}>Kopiuj MIST</button>
        <button type="button" className="rounded bg-navy px-3 py-2 text-sm" onClick={toMedevac}>Przekaż do MEDEVAC 9-LINE</button>
      </div>
      <p role="status" className="text-sm text-warning">{message}</p>

      <h3 className="font-semibold">Punkty CCP / HLZ</h3>
      <label className="block text-sm">Prędkość transportu (km/h)
        <input className={field} type="number" min={1} value={speed} onChange={(e) => setSpeed(Math.max(1, Number(e.target.value)))} />
      </label>
      {!from && <p className="text-sm text-slate-400">Przypisz rannemu jednostkę z mapy, aby policzyć odległości.</p>}
      {(from ? routes : ccps.map((ccp) => ({ ccp, meters: null, blocked: [] as string[] }))).map(({ ccp, meters, blocked }) => (
        <div key={ccp.id} className="flex gap-2 rounded border border-navy p-2 text-sm">
          <div className="min-w-0 flex-1">
            <b>{ccp.name}</b>
            {meters !== null && <span> · {formatDistance(meters)} · ok. {Math.ceil(meters / ((speed * 1000) / 60))} min</span>}
            {blocked.map((text) => <div key={text} className="text-hostile">NIE IDŹ PROSTO: {text}</div>)}
          </div>
          <button type="button" className="text-hostile" onClick={() => setCcps((all) => all.filter((c) => c.id !== ccp.id))}>Usuń</button>
        </div>
      ))}
      <label className="block text-sm">Nazwa nowego punktu<input className={field} value={name} onChange={(e) => setName(e.target.value)} /></label>
      <LocationPicker lat={null} lng={null} onPick={(lat, lng) => setAt([lat, lng])} />
      <button type="button" disabled={!at} className={`${button} disabled:opacity-50`} onClick={() => {
        if (!at) return
        setCcps((all) => [...all, { id: `${Date.now()}`, name: name.trim() || `CCP ${all.length + 1}`, lat: at[0], lng: at[1] }])
        setName('')
      }}>Dodaj punkt</button>
      <p className="text-xs text-warning">Sprawdzana jest tylko linia prosta względem stref wpisanych na mapę. To nie jest wyznaczona bezpieczna trasa: drogę potwierdź w terenie.</p>
    </section>
  )
}
