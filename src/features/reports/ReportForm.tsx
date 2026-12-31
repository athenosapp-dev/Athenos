import { useState, type ChangeEvent, type FormEvent } from 'react'
import LocationPicker from './LocationPicker'
import { CREDIBILITY, MEDEVAC_LINES, PRIORITIES, RELIABILITY, TYPES, validate, withLocation, type IntelReport } from './model'

const field = 'mt-1 w-full min-w-0 rounded border border-navy bg-base p-2 text-sm'
const MAX_IMAGE = 200 * 1024

interface Props {
  report: IntelReport
  onSave: (report: IntelReport) => void
  onCancel: () => void
}

export default function ReportForm({ report, onSave, onCancel }: Props) {
  const [draft, setDraft] = useState(report)
  const [picking, setPicking] = useState(false)
  const [errors, setErrors] = useState<string[]>([])
  const [link, setLink] = useState('')
  const set = (patch: Partial<IntelReport>) => setDraft((d) => ({ ...d, ...patch }))

  const text = (key: 'title' | 'size' | 'activity' | 'unit' | 'equipment', label: string) => (
    <label className="block text-sm">
      {label}
      <input className={field} value={draft[key]} onChange={(e) => set({ [key]: e.target.value })} />
    </label>
  )

  const select = <K extends 'reportType' | 'priority' | 'sourceReliability' | 'infoCredibility'>(key: K, label: string, options: Record<string, string>, codes = false) => (
    <label className="block text-sm">
      {label}
      <select className={field} value={draft[key]} onChange={(e) => set({ [key]: e.target.value })}>
        {Object.entries(options).map(([id, name]) => (
          <option key={id} value={id}>{codes ? `${id} – ${name}` : name}</option>
        ))}
      </select>
    </label>
  )

  const coordinate = (key: 'locationLat' | 'locationLng', label: string) => (
    <label className="block text-sm">
      {label}
      <input className={field} type="number" step="any" value={draft[key] ?? ''} onChange={(e) => {
        const value = e.target.value === '' ? null : Number(e.target.value)
        setDraft((d) => ({ ...d, ...withLocation(key === 'locationLat' ? value : d.locationLat, key === 'locationLng' ? value : d.locationLng) }))
      }} />
    </label>
  )

  const addImage = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    if (!file.type.startsWith('image/') || file.size > MAX_IMAGE) return setErrors(['obraz do 200 kB'])
    const reader = new FileReader()
    reader.onload = () => setDraft((d) => ({ ...d, attachments: [...d.attachments, { name: file.name, data: String(reader.result) }] }))
    reader.readAsDataURL(file)
  }

  const submit = (event: FormEvent) => {
    event.preventDefault()
    const problems = validate(draft)
    setErrors(problems)
    if (!problems.length) onSave(draft)
  }

  return (
    <form onSubmit={submit} className="space-y-3 rounded border border-navy bg-panel p-3">
      <div className="grid gap-2 sm:grid-cols-2">
        {select('reportType', 'Typ raportu', TYPES)}
        {select('priority', 'Priorytet', PRIORITIES)}
        {text('title', 'Tytuł')}
        <label className="block text-sm">
          Czas zdarzenia (Zulu)
          <input className={field} type="datetime-local" value={draft.time.slice(0, 16)} onChange={(e) => e.target.value && set({ time: new Date(`${e.target.value}Z`).toISOString() })} />
        </label>
        {draft.reportType === 'SALUTE' && (
          <>
            {text('size', 'S – wielkość')}
            {text('activity', 'A – aktywność')}
            {text('unit', 'U – jednostka / oznaczenia')}
            {text('equipment', 'E – uzbrojenie / sprzęt')}
          </>
        )}
        {draft.reportType === 'MEDEVAC_9LINE' &&
          Object.entries(MEDEVAC_LINES).map(([key, label]) => (
            <label key={key} className="block text-sm">
              {label}
              <input className={field} value={draft.medevac[key] ?? ''} onChange={(e) => set({ medevac: { ...draft.medevac, [key]: e.target.value } })} />
            </label>
          ))}
        {coordinate('locationLat', draft.reportType === 'MEDEVAC_9LINE' ? '1. Lokalizacja – Lat' : 'Lat')}
        {coordinate('locationLng', 'Lon')}
      </div>
      <p className="font-mono text-xs text-slate-400">MGRS: {draft.locationMgrs || '-'}</p>
      <button type="button" onClick={() => setPicking((p) => !p)} className="rounded border border-navy px-3 py-2 text-sm">
        {picking ? 'Zamknij mapę' : 'Pobierz współrzędne z mapy'}
      </button>
      {picking && <LocationPicker lat={draft.locationLat} lng={draft.locationLng} onPick={(lat, lng) => set(withLocation(lat, lng))} />}
      <div className="grid gap-2 sm:grid-cols-2">
        {select('sourceReliability', 'Wiarygodność źródła', RELIABILITY, true)}
        {select('infoCredibility', 'Wiarygodność informacji', CREDIBILITY, true)}
      </div>
      <label className="block text-sm">
        Opis / uwagi
        <textarea className={field} rows={3} value={draft.notes} onChange={(e) => set({ notes: e.target.value })} />
      </label>
      <div className="space-y-2 text-sm">
        <div className="flex gap-2">
          <input className={field} aria-label="Nazwa lub link załącznika" placeholder="Nazwa lub link załącznika" value={link} onChange={(e) => setLink(e.target.value)} />
          <button type="button" className="rounded border border-navy px-3" onClick={() => {
            if (!link.trim()) return
            set({ attachments: [...draft.attachments, { name: link.trim(), data: '' }] })
            setLink('')
          }}>Dodaj</button>
        </div>
        <input type="file" accept="image/*" aria-label="Zdjęcie do 200 kB" onChange={addImage} />
        {draft.attachments.map((a, i) => (
          <div key={i} className="flex items-center gap-2">
            {a.data && <img src={a.data} alt="" className="h-10 w-10 object-cover" />}
            <span className="min-w-0 flex-1 truncate">{a.name}</span>
            <button type="button" className="text-hostile" onClick={() => set({ attachments: draft.attachments.filter((_, j) => j !== i) })}>Usuń</button>
          </div>
        ))}
      </div>
      {errors.length > 0 && <p role="alert" className="text-sm text-hostile">Uzupełnij lub popraw: {errors.join(', ')}</p>}
      <div className="flex gap-2">
        <button type="submit" className="rounded bg-navy px-3 py-2 text-sm">Zapisz raport</button>
        <button type="button" onClick={onCancel} className="rounded border border-navy px-3 py-2 text-sm">Anuluj</button>
      </div>
    </form>
  )
}
