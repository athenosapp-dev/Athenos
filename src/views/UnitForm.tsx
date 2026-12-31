import { useState, type FormEvent } from 'react'
import { formatLatLng } from '../map/coords'
import { AFFILIATIONS, UNIT_TYPES, type Affiliation, type UnitMarker, type UnitType } from '../types'

interface Props {
  unit: UnitMarker
  isNew: boolean
  onSave: (unit: UnitMarker) => void
  onDelete: () => void
  onCancel: () => void
}

const field = 'mt-1 w-full rounded border border-navy bg-base p-2 text-sm'

export default function UnitForm({ unit, isNew, onSave, onDelete, onCancel }: Props) {
  const [draft, setDraft] = useState(unit)
  const set = (patch: Partial<UnitMarker>) => setDraft((d) => ({ ...d, ...patch }))

  const submit = (event: FormEvent) => {
    event.preventDefault()
    const name = draft.name.trim()
    if (!name) return
    // Pozycja zawsze z aktualnej jednostki: znacznik można przeciągnąć w trakcie edycji
    onSave({
      ...draft,
      name,
      lat: unit.lat,
      lng: unit.lng,
      mgrs: unit.mgrs,
      lastUpdated: new Date().toISOString(),
    })
  }

  return (
    <form onSubmit={submit} className="space-y-3 text-sm">
      <h2 className="font-semibold">{isNew ? 'Nowa jednostka' : 'Edycja jednostki'}</h2>
      <p className="font-mono text-xs text-slate-400">
        {formatLatLng(unit.lat, unit.lng)}
        <br />
        {unit.mgrs}
      </p>
      <label className="block">
        Nazwa
        <input className={field} value={draft.name} onChange={(e) => set({ name: e.target.value })} required autoFocus />
      </label>
      <label className="block">
        Przynależność
        <select className={field} value={draft.affiliation} onChange={(e) => set({ affiliation: e.target.value as Affiliation })}>
          {Object.entries(AFFILIATIONS).map(([id, { label }]) => (
            <option key={id} value={id}>{label}</option>
          ))}
        </select>
      </label>
      <label className="block">
        Typ
        <select className={field} value={draft.type} onChange={(e) => set({ type: e.target.value as UnitType })}>
          {Object.entries(UNIT_TYPES).map(([id, label]) => (
            <option key={id} value={id}>{label}</option>
          ))}
        </select>
      </label>
      <label className="block">
        Kurs (0–359°)
        <input className={field} type="number" min={0} max={359} value={draft.heading} onChange={(e) => set({ heading: Number(e.target.value) })} />
      </label>
      <label className="block">
        Notatki
        <textarea className={field} rows={3} value={draft.notes} onChange={(e) => set({ notes: e.target.value })} />
      </label>
      <div className="flex flex-wrap gap-2">
        <button type="submit" className="rounded bg-navy px-3 py-2">Zapisz</button>
        <button type="button" onClick={onCancel} className="rounded border border-navy px-3 py-2">Anuluj</button>
        {!isNew && (
          <button type="button" onClick={onDelete} className="rounded border border-hostile px-3 py-2 text-hostile">Usuń</button>
        )}
      </div>
    </form>
  )
}
