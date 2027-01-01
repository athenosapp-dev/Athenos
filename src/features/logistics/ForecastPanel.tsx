import { useEffect, useMemo, useState } from 'react'
import { useLocalStorage } from '../../hooks/useLocalStorage'
import { burnRate, simulate, type Reading } from './forecast'

const RESOURCES = { ammo: 'Amunicja', fuel: 'Paliwo', batteries: 'Baterie' } as const
type Resource = keyof typeof RESOURCES
type History = Record<string, ({ t: number } & Record<Resource, number>)[]>

const field = 'mt-1 w-full min-w-0 rounded border border-navy bg-base p-2 text-sm'

const isHistory = (value: unknown): value is History => typeof value === 'object' && value !== null && Object.values(value).every(Array.isArray)

function read(key: string, fallback: string): any {
  try {
    return JSON.parse(localStorage.getItem(key) ?? fallback)
  } catch {
    return JSON.parse(fallback)
  }
}

const readUnits = (): { id: string; name: string }[] => {
  const units = read('athenos_units_v1', '[]')
  return Array.isArray(units) ? units.filter((u) => u && typeof u.id === 'string' && u.affiliation === 'friendly') : []
}

function Chart({ p50, p90 }: { p50: number; p90: number }) {
  const max = Math.max(p50, p90, 1)
  return (
    <svg viewBox="0 0 300 46" className="w-full" role="img" aria-label={`P50 ${p50.toFixed(1)} h, P90 ${p90.toFixed(1)} h`}>
      {[['P50', p50, '#3B82F6'], ['P90', p90, '#F59E0B']].map(([label, value, color], i) => (
        <g key={label as string} transform={`translate(0 ${i * 24})`} fontSize="11" fill="#d7dee7">
          <text x="0" y="14">{label}</text>
          <rect x="30" y="3" height="14" width={(Number(value) / max) * 210} fill={color as string} />
          <text x={35 + (Number(value) / max) * 210} y="14">{Number(value).toFixed(1)} h</text>
        </g>
      ))}
    </svg>
  )
}

export default function ForecastPanel() {
  const [history, setHistory] = useLocalStorage<History>('athenos_logistics_history_v1', {}, isHistory)
  const [selected, setSelected] = useState('')
  const [manual, setManual] = useState('')
  const [maxDelay, setMaxDelay] = useState(2)
  const [lead, setLead] = useState(1)
  const [units] = useState(readUnits)
  const unit = units.find((u) => u.id === selected) ?? units[0]

  // Migawka stanów: zmiany w ciągu minuty nadpisują ostatni wpis
  useEffect(() => {
    const record = () => {
      const states = read('athenos_logistics_v1', '{}')
      const now = Date.now()
      setHistory((all) => {
        let changed = false
        const next = { ...all }
        for (const { id } of units) {
          const state = { ammo: states[id]?.ammo ?? 100, fuel: states[id]?.fuel ?? 100, batteries: states[id]?.batteries ?? 100 }
          const list = next[id] ?? []
          const last = list[list.length - 1]
          if (last && last.ammo === state.ammo && last.fuel === state.fuel && last.batteries === state.batteries) continue
          const keep = list.length > 1 && now - last.t < 60_000 ? list.slice(0, -1) : list
          next[id] = [...keep, { t: now, ...state }].slice(-200)
          changed = true
        }
        return changed ? next : all
      })
    }
    record()
    const timer = setInterval(record, 2000)
    return () => clearInterval(timer)
  }, [units, setHistory])

  const list = unit ? history[unit.id] ?? [] : []
  const latest = list[list.length - 1]

  const results = useMemo(
    () =>
      (Object.keys(RESOURCES) as Resource[]).map((key) => {
        const readings: Reading[] = list.map((s) => ({ t: s.t, value: s[key] }))
        // Bieżąca chwila domyka okres, żeby przerwa bez zmian obniżała średnią
        if (latest) readings.push({ t: Date.now(), value: latest[key] })
        const rate = Number(manual) > 0 ? Number(manual) : burnRate(readings)
        const level = latest?.[key] ?? 100
        return { key, level, rate, forecast: rate && rate > 0 ? simulate(level, rate, maxDelay) : null }
      }),
    [list, latest, manual, maxDelay],
  )

  if (!unit) return null

  const advice = (p90: number, delay90: number) => {
    const hours = p90 - lead - delay90
    if (hours <= 0) return 'Wyślij RESUPPLY natychmiast'
    const by = new Date(Date.now() + hours * 3_600_000).toISOString()
    return `Wyślij RESUPPLY przed ${by.slice(11, 16)} UTC (${by.slice(0, 10)})`
  }

  return (
    <section className="mx-auto max-w-4xl space-y-3 p-4">
      <h2 className="font-semibold">Prognoza zużycia (Monte Carlo, 1000 przebiegów)</h2>
      <div className="grid gap-2 sm:grid-cols-2">
        <label className="block text-sm">Jednostka
          <select className={field} value={unit.id} onChange={(e) => setSelected(e.target.value)}>
            {units.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
          </select>
        </label>
        <label className="block text-sm">Zużycie ręczne (%/h, puste = z historii)<input className={field} type="number" min={0} value={manual} onChange={(e) => setManual(e.target.value)} /></label>
        <label className="block text-sm">Czas dostawy (h)<input className={field} type="number" min={0} step={0.5} value={lead} onChange={(e) => setLead(Math.max(0, Number(e.target.value)))} /></label>
        <label className="block text-sm">Maks. opóźnienie (h)<input className={field} type="number" min={0} step={0.5} value={maxDelay} onChange={(e) => setMaxDelay(Math.max(0, Number(e.target.value)))} /></label>
      </div>
      {results.map(({ key, level, rate, forecast }) => (
        <div key={key} className="rounded border border-navy p-3 text-sm">
          <b>{RESOURCES[key]}: {level}%</b>
          {forecast && rate ? (
            <>
              <span> · zużycie {rate.toFixed(1)}%/h</span>
              <Chart p50={forecast.p50} p90={forecast.p90} />
              <p className="text-warning">{advice(forecast.p90, forecast.delay90)}</p>
            </>
          ) : (
            <p className="text-slate-400">{rate === 0 ? 'Brak zużycia w historii' : 'Za mało danych (min. 30 minut historii). Podaj zużycie ręcznie.'}</p>
          )}
        </div>
      ))}
      <p className="text-xs text-slate-400">Model orientacyjny: 15% godzin ma zużycie 2,5 razy większe. P90 to czas, który zapas przetrwa w 90% przebiegów. Historia zbiera się, gdy ta zakładka jest otwarta.</p>
    </section>
  )
}
