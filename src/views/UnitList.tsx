import { Crosshair, Pencil } from 'lucide-react'
import { useState } from 'react'
import { AFFILIATIONS, UNIT_TYPES, type UnitMarker } from '../types'

interface Props {
  units: UnitMarker[]
  onFocus: (unit: UnitMarker) => void
  onEdit: (unit: UnitMarker) => void
}

const field = 'w-full rounded border border-navy bg-base p-2 text-sm'

export default function UnitList({ units, onFocus, onEdit }: Props) {
  const [query, setQuery] = useState('')
  const [affiliation, setAffiliation] = useState('')
  const [type, setType] = useState('')

  const visible = units.filter(
    (u) =>
      u.name.toLowerCase().includes(query.trim().toLowerCase()) &&
      (!affiliation || u.affiliation === affiliation) &&
      (!type || u.type === type),
  )

  return (
    <div className="space-y-2">
      <input className={field} placeholder="Szukaj po nazwie" aria-label="Szukaj po nazwie" value={query} onChange={(e) => setQuery(e.target.value)} />
      <select className={field} aria-label="Przynależność" value={affiliation} onChange={(e) => setAffiliation(e.target.value)}>
        <option value="">Wszystkie przynależności</option>
        {Object.entries(AFFILIATIONS).map(([id, { label }]) => (
          <option key={id} value={id}>{label}</option>
        ))}
      </select>
      <select className={field} aria-label="Typ" value={type} onChange={(e) => setType(e.target.value)}>
        <option value="">Wszystkie typy</option>
        {Object.entries(UNIT_TYPES).map(([id, label]) => (
          <option key={id} value={id}>{label}</option>
        ))}
      </select>
      <p className="text-xs text-slate-400">Jednostki: {visible.length} z {units.length}</p>
      <ul className="space-y-1">
        {visible.map((u) => (
          <li key={u.id} className="flex items-center gap-2 rounded border border-navy p-2 text-sm">
            <span className="h-3 w-3 shrink-0 rounded-sm" style={{ background: AFFILIATIONS[u.affiliation].color }} />
            <span className="min-w-0 flex-1">
              <span className="block truncate">{u.name}</span>
              <span className="block text-xs text-slate-400">{UNIT_TYPES[u.type]}</span>
            </span>
            <button type="button" onClick={() => onFocus(u)} aria-label={`Wycentruj: ${u.name}`} className="p-1">
              <Crosshair size={16} />
            </button>
            <button type="button" onClick={() => onEdit(u)} aria-label={`Edytuj: ${u.name}`} className="p-1">
              <Pencil size={16} />
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
