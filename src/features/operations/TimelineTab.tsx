import { Trash2 } from 'lucide-react'
import { formatOffset, newId, PHASE_STATUS, type OperationPlan, type Phase } from './model'

const field = 'min-w-0 rounded border border-navy bg-base p-2 text-sm'

export default function TimelineTab({ op, onChange }: { op: OperationPlan; onChange: (patch: Partial<OperationPlan>) => void }) {
  const phases = [...op.phases].sort((a, b) => a.offsetMinutes - b.offsetMinutes)

  const update = (id: string, patch: Partial<Phase>) =>
    onChange({
      phases: op.phases.map((p) => {
        if (p.id === id) return { ...p, ...patch }
        // Aktywna może być tylko jedna faza
        return patch.status === 'active' && p.status === 'active' ? { ...p, status: 'planned' } : p
      }),
    })

  const add = () =>
    onChange({ phases: [...op.phases, { id: newId(), name: 'Nowa faza', offsetMinutes: 0, description: '', status: 'planned' }] })

  return (
    <div className="space-y-3">
      <ol className="flex gap-2 overflow-x-auto pb-2">
        {phases.map((p) => (
          <li key={p.id} className={`min-w-28 border-t-4 pt-2 text-sm ${p.status === 'active' ? 'border-warning' : 'border-navy'}`}>
            <div className="font-mono text-warning">{formatOffset(p.offsetMinutes)}</div>
            <div>{p.name}</div>
          </li>
        ))}
      </ol>
      {/* Kolejność według dodania, żeby wiersz nie przeskakiwał podczas wpisywania */}
      {op.phases.map((p) => (
        <div key={p.id} className="flex flex-wrap items-center gap-2 rounded border border-navy p-2">
          <input className={`${field} w-24`} type="number" aria-label="Minuty od H" value={p.offsetMinutes} onChange={(e) => update(p.id, { offsetMinutes: Number(e.target.value) })} />
          <input className={`${field} flex-1`} aria-label="Nazwa fazy" value={p.name} onChange={(e) => update(p.id, { name: e.target.value })} />
          <select className={field} aria-label="Status fazy" value={p.status} onChange={(e) => update(p.id, { status: e.target.value as Phase['status'] })}>
            {Object.entries(PHASE_STATUS).map(([id, label]) => (
              <option key={id} value={id}>{label}</option>
            ))}
          </select>
          <button type="button" aria-label="Usuń fazę" className="p-1 text-hostile" onClick={() => onChange({ phases: op.phases.filter((x) => x.id !== p.id) })}>
            <Trash2 size={16} />
          </button>
          <input className={`${field} w-full`} aria-label="Opis fazy" placeholder="Opis" value={p.description} onChange={(e) => update(p.id, { description: e.target.value })} />
        </div>
      ))}
      <button type="button" onClick={add} className="rounded bg-navy px-3 py-2 text-sm">Dodaj fazę</button>
    </div>
  )
}
