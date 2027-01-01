import { useState } from 'react'
import { useLocalStorage } from '../../hooks/useLocalStorage'
import type { UnitMarker } from '../../types'

const RESOURCES = { ammo: 'Amunicja', fuel: 'Paliwo', batteries: 'Baterie', supplies: 'Racje / woda', vehicles: 'Sprawność pojazdów' } as const
type Resource = keyof typeof RESOURCES
type State = Record<Resource, number> & { present: number; total: number }

const FULL: State = { ammo: 100, fuel: 100, batteries: 100, supplies: 100, vehicles: 100, present: 30, total: 30 }
const ALERT = 30

const level = (value: number) =>
  value >= 80 ? ['GREEN', '#22C55E'] : value >= 50 ? ['AMBER', '#F59E0B'] : value >= 25 ? ['RED', '#EF4444'] : ['BLACK', '#000000']

const isStates = (value: unknown): value is Record<string, State> =>
  typeof value === 'object' && value !== null && !Array.isArray(value) && Object.values(value).every((s) => s && Number.isFinite(s.total))

function readUnits(): UnitMarker[] {
  try {
    const stored: unknown = JSON.parse(localStorage.getItem('athenos_units_v1') ?? '[]')
    return Array.isArray(stored) ? stored.filter((u) => u && typeof u.id === 'string' && u.affiliation === 'friendly') : []
  } catch {
    return []
  }
}

const strength = (s: State) => (s.total > 0 ? Math.round((s.present / s.total) * 100) : 0)

function Bar({ value, label }: { value: number; label: string }) {
  const [name, color] = level(value)
  return (
    <div className="text-xs">
      <div className="flex justify-between">
        <span>{label}</span>
        <span>{value}% {name}</span>
      </div>
      <div className="h-2 rounded border border-slate-500">
        <div className="h-full" style={{ width: `${value}%`, background: color }} />
      </div>
    </div>
  )
}

export default function LogisticsView() {
  const [states, setStates] = useLocalStorage<Record<string, State>>('athenos_logistics_v1', {}, isStates)
  const [units] = useState(readUnits)

  const resupply = (unit: UnitMarker, s: State) => {
    const low = (key: Resource) => (s[key] < 80 ? `uzupełnić ${100 - s[key]}% (stan ${s[key]}%)` : '')
    const prefill = {
      lat: unit.lat,
      lng: unit.lng,
      fields: {
        callsign: unit.name,
        ammunition: low('ammo'),
        water: low('supplies'),
        rations: low('supplies'),
        batteries: low('batteries'),
        details: [low('fuel') && `Paliwo: ${low('fuel')}`, low('vehicles') && `Pojazdy sprawne: ${s.vehicles}%`, `Stan osobowy ${s.present}/${s.total}`].filter(Boolean).join('; '),
      },
    }
    sessionStorage.setItem('athenos_resupply_prefill', JSON.stringify(prefill))
    location.hash = 'support'
  }

  return (
    <div className="mx-auto max-w-4xl space-y-3 p-4">
      {!units.length && <p className="text-slate-400">Brak własnych jednostek. <a href="#map" className="underline">Dodaj je na mapie.</a></p>}
      {units.map((unit) => {
        const s = { ...FULL, ...states[unit.id] }
        const set = (patch: Partial<State>) => setStates((all) => ({ ...all, [unit.id]: { ...s, ...patch } }))
        const critical = [...Object.entries(RESOURCES).filter(([k]) => s[k as Resource] < ALERT).map(([, l]) => l), ...(strength(s) < ALERT ? ['Stan osobowy'] : [])]
        return (
          <section key={unit.id} className="space-y-2 rounded border border-navy bg-panel p-3">
            <h2 className="font-semibold">{unit.name}</h2>
            {critical.length > 0 && <p role="alert" className="rounded border-2 border-hostile p-2 text-sm">Poniżej {ALERT}%: {critical.join(', ')}</p>}
            <div className="grid gap-2 sm:grid-cols-2">
              {Object.entries(RESOURCES).map(([key, label]) => (
                <div key={key}>
                  <Bar value={s[key as Resource]} label={label} />
                  <input type="range" className="w-full" min={0} max={100} step={5} aria-label={`${unit.name}: ${label}`} value={s[key as Resource]} onChange={(e) => set({ [key]: Number(e.target.value) })} />
                </div>
              ))}
              <div>
                <Bar value={strength(s)} label="Stan osobowy" />
                <div className="mt-1 flex items-center gap-2">
                  <input type="number" min={0} max={s.total} aria-label={`${unit.name}: obecni`} className="w-20 rounded border border-navy bg-base p-2 text-sm" value={s.present} onChange={(e) => set({ present: Math.min(s.total, Math.max(0, Number(e.target.value))) })} />
                  /
                  <input type="number" min={0} aria-label={`${unit.name}: etat`} className="w-20 rounded border border-navy bg-base p-2 text-sm" value={s.total} onChange={(e) => { const total = Math.max(0, Number(e.target.value)); set({ total, present: Math.min(s.present, total) }) }} />
                </div>
              </div>
            </div>
            <button type="button" className="rounded bg-navy px-3 py-2 text-sm" onClick={() => resupply(unit, s)}>Utwórz zapotrzebowanie RESUPPLY</button>
          </section>
        )
      })}
    </div>
  )
}
