import { useState } from 'react'
import { CATEGORIES, isDrawings, type Drawing } from '../../drawings'
import { useLocalStorage } from '../../hooks/useLocalStorage'
import LocationPicker from '../reports/LocationPicker'

const COLUMNS = { name: 'Sieć', primary: 'Kanał podstawowy (MHz)', backup: 'Kanał zapasowy (MHz)', callsign: 'Kryptonim dowódcy', mode: 'Modulacja / szyfrowanie', keyChange: 'Zmiana kluczy (UTC)' } as const
type Net = Record<keyof typeof COLUMNS, string> & { id: string }

const field = 'mt-1 w-full min-w-0 rounded border border-navy bg-base p-2 text-sm'

const isNets = (value: unknown): value is Net[] => Array.isArray(value) && value.every((n) => n && typeof n.id === 'string')

export default function CommsView() {
  const [nets, setNets] = useLocalStorage<Net[]>('athenos_comms_v1', [], isNets)
  const [drawings, setDrawings] = useLocalStorage<Drawing[]>('athenos_drawings_v1', [], isDrawings)
  const [category, setCategory] = useState<'jamming' | 'retrans'>('jamming')
  const [description, setDescription] = useState('')
  const [radius, setRadius] = useState(1000)
  const [at, setAt] = useState<{ lat: number; lng: number } | null>(null)
  const marks = drawings.filter((d) => d.category === 'jamming' || d.category === 'retrans')

  const add = () => {
    if (!at) return
    const { label, color } = CATEGORIES[category]
    setDrawings((all) => [...all, { id: `${Date.now()}`, name: `${label}: ${description.trim() || 'bez opisu'}`, category, color, visible: true, points: [[at.lat, at.lng]], radius }])
    setDescription('')
  }

  return (
    <div className="mx-auto max-w-4xl space-y-4 p-4">
      <p className="text-xs text-warning">Tylko fikcyjne częstotliwości i kryptonimy. Dane nie są szyfrowane.</p>
      <section className="space-y-2">
        <h2 className="font-semibold">Sieci radiowe</h2>
        {nets.map((net) => (
          <div key={net.id} className="grid gap-2 rounded border border-navy p-3 sm:grid-cols-3">
            {Object.entries(COLUMNS).map(([key, label]) => (
              <label key={key} className="block text-xs">
                {label}
                <input className={field} type={key === 'keyChange' ? 'datetime-local' : 'text'} value={net[key as keyof typeof COLUMNS] ?? ''} onChange={(e) => setNets((all) => all.map((n) => (n.id === net.id ? { ...n, [key]: e.target.value } : n)))} />
              </label>
            ))}
            <button type="button" className="text-left text-sm text-hostile" onClick={() => window.confirm('Usunąć sieć?') && setNets((all) => all.filter((n) => n.id !== net.id))}>Usuń sieć</button>
          </div>
        ))}
        <button type="button" className="rounded bg-navy px-3 py-2 text-sm" onClick={() => setNets((all) => [...all, { id: `${Date.now()}`, name: '', primary: '', backup: '', callsign: '', mode: '', keyChange: '' }])}>Dodaj sieć</button>
      </section>

      <section className="space-y-2 rounded border border-navy p-3">
        <h2 className="font-semibold">Zgłoszone zakłócenia i retransmisja</h2>
        <div className="grid gap-2 sm:grid-cols-3">
          <label className="block text-sm">Rodzaj
            <select className={field} value={category} onChange={(e) => setCategory(e.target.value as 'jamming' | 'retrans')}>
              <option value="jamming">Zakłócenia GPS / radia</option>
              <option value="retrans">Punkt retransmisji</option>
            </select>
          </label>
          <label className="block text-sm">Opis<input className={field} value={description} onChange={(e) => setDescription(e.target.value)} /></label>
          <label className="block text-sm">Promień (m)<input className={field} type="number" min={50} step={50} value={radius} onChange={(e) => setRadius(Math.max(50, Number(e.target.value)))} /></label>
        </div>
        <LocationPicker lat={null} lng={null} onPick={(lat, lng) => setAt({ lat, lng })} />
        <button type="button" disabled={!at} className="rounded bg-navy px-3 py-2 text-sm disabled:opacity-50" onClick={add}>Dodaj na mapę taktyczną</button>
        {marks.map((d) => (
          <div key={d.id} className="flex gap-2 text-sm">
            <span className="min-w-0 flex-1">{d.name} · {d.radius} m</span>
            <button type="button" className="text-hostile" onClick={() => setDrawings((all) => all.filter((x) => x.id !== d.id))}>Usuń</button>
          </div>
        ))}
      </section>
    </div>
  )
}
