import { Trash2 } from 'lucide-react'
import { useState } from 'react'
import { newId, PRIORITY, TASK_STATUS, type OperationPlan, type Task } from './model'

const field = 'min-w-0 rounded border border-navy bg-base p-2 text-sm'

export default function TasksTab({ op, onChange }: { op: OperationPlan; onChange: (patch: Partial<OperationPlan>) => void }) {
  const [status, setStatus] = useState('')
  const [unit, setUnit] = useState('')
  const units = [...new Set(op.tasks.map((t) => t.assignedUnit).filter(Boolean))]
  const visible = op.tasks.filter((t) => (!status || t.status === status) && (!unit || t.assignedUnit === unit))

  const update = (id: string, patch: Partial<Task>) =>
    onChange({ tasks: op.tasks.map((t) => (t.id === id ? { ...t, ...patch } : t)) })

  const add = () => {
    setStatus('')
    setUnit('')
    onChange({ tasks: [...op.tasks, { id: newId(), title: 'Nowe zadanie', assignedUnit: '', priority: 'medium', status: 'pending', dueOffsetMinutes: 0 }] })
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        <select className={field} aria-label="Filtr statusu" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">Wszystkie statusy</option>
          {Object.entries(TASK_STATUS).map(([id, label]) => (
            <option key={id} value={id}>{label}</option>
          ))}
        </select>
        <select className={field} aria-label="Filtr pododdziału" value={unit} onChange={(e) => setUnit(e.target.value)}>
          <option value="">Wszystkie pododdziały</option>
          {units.map((u) => (
            <option key={u} value={u}>{u}</option>
          ))}
        </select>
        <button type="button" onClick={add} className="rounded bg-navy px-3 py-2 text-sm">Dodaj zadanie</button>
      </div>
      {visible.map((t) => (
        <div key={t.id} className="flex flex-wrap items-center gap-2 rounded border border-navy p-2">
          <input type="checkbox" className="h-5 w-5" aria-label="Wykonane" checked={t.status === 'done'} onChange={(e) => update(t.id, { status: e.target.checked ? 'done' : 'pending' })} />
          <input className={`${field} flex-1`} aria-label="Treść zadania" value={t.title} onChange={(e) => update(t.id, { title: e.target.value })} />
          <button type="button" aria-label="Usuń zadanie" className="p-1 text-hostile" onClick={() => onChange({ tasks: op.tasks.filter((x) => x.id !== t.id) })}>
            <Trash2 size={16} />
          </button>
          <input className={`${field} w-36`} aria-label="Pododdział" placeholder="Pododdział" value={t.assignedUnit} onChange={(e) => update(t.id, { assignedUnit: e.target.value })} />
          <select className={field} aria-label="Priorytet" value={t.priority} onChange={(e) => update(t.id, { priority: e.target.value as Task['priority'] })}>
            {Object.entries(PRIORITY).map(([id, label]) => (
              <option key={id} value={id}>{label}</option>
            ))}
          </select>
          <select className={field} aria-label="Status" value={t.status} onChange={(e) => update(t.id, { status: e.target.value as Task['status'] })}>
            {Object.entries(TASK_STATUS).map(([id, label]) => (
              <option key={id} value={id}>{label}</option>
            ))}
          </select>
          <label className="text-xs">
            Termin (min od H)
            <input className={`${field} ml-1 w-24`} type="number" value={t.dueOffsetMinutes} onChange={(e) => update(t.id, { dueOffsetMinutes: Number(e.target.value) })} />
          </label>
        </div>
      ))}
    </div>
  )
}
