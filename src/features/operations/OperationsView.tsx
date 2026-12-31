import { useState } from 'react'
import { useLocalStorage } from '../../hooks/useLocalStorage'
import type { UnitMarker } from '../../types'
import { download, toText } from './export'
import { createOperation, isOperations, newId, OP_STATUS, sampleOperation, type OperationPlan } from './model'
import OpordTab from './OpordTab'
import TasksTab from './TasksTab'
import TimelineTab from './TimelineTab'

const TABS = { opord: 'OPORD 5-punktowy', timeline: 'Oś czasu i fazy', tasks: 'Zadania' } as const
const field = 'min-w-0 rounded border border-navy bg-base p-2 text-sm'
const button = 'rounded border border-navy px-3 py-2 text-sm'

const isUnits = (value: unknown): value is UnitMarker[] =>
  Array.isArray(value) && value.every((u) => u && typeof u.id === 'string' && typeof u.name === 'string')

export default function OperationsView() {
  const [ops, setOps] = useLocalStorage<OperationPlan[]>('athenos_operations_v1', [sampleOperation()], isOperations)
  const [units] = useState<UnitMarker[]>(() => {
    try {
      const stored: unknown = JSON.parse(localStorage.getItem('athenos_units_v1') ?? '[]')
      return isUnits(stored) ? stored : []
    } catch {
      return []
    }
  })
  const [selected, setSelected] = useState<string | undefined>(ops[0]?.id)
  const [filter, setFilter] = useState('')
  const [tab, setTab] = useState<keyof typeof TABS>('opord')
  const [message, setMessage] = useState('')
  const op = ops.find((o) => o.id === selected)
  const linked = units.filter((u) => op?.linkedUnitIds.includes(u.id))

  const change = (patch: Partial<OperationPlan>) =>
    setOps((all) => all.map((o) => (o.id === selected ? { ...o, ...patch, updatedAt: new Date().toISOString() } : o)))

  const add = (next: OperationPlan) => {
    setOps((all) => [...all, next])
    setSelected(next.id)
    setFilter('')
  }

  const duplicate = (source: OperationPlan) => {
    const now = new Date().toISOString()
    add({ ...structuredClone(source), id: newId(), codename: `${source.codename} (kopia)`, status: 'draft', createdAt: now, updatedAt: now })
  }

  const remove = (target: OperationPlan) => {
    if (!window.confirm(`Usunąć "${target.codename}"?`)) return
    setOps((all) => all.filter((o) => o.id !== target.id))
    setSelected(ops.find((o) => o.id !== target.id)?.id)
  }

  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setMessage('Skopiowano')
    } catch {
      setMessage('Nie udało się skopiować')
    }
    setTimeout(() => setMessage(''), 2000)
  }

  return (
    <div className="flex flex-col gap-4 p-4 lg:flex-row">
      <div className="space-y-2 lg:w-64 lg:shrink-0">
        <button type="button" onClick={() => add(createOperation())} className="w-full rounded bg-navy p-2 text-sm">Nowa operacja</button>
        <select className={`${field} w-full`} aria-label="Filtr statusu operacji" value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="">Wszystkie statusy</option>
          {Object.entries(OP_STATUS).map(([id, label]) => (
            <option key={id} value={id}>{label}</option>
          ))}
        </select>
        {ops.filter((o) => !filter || o.status === filter).map((o) => {
          const done = o.tasks.filter((t) => t.status === 'done').length
          return (
            <button key={o.id} type="button" onClick={() => setSelected(o.id)} aria-pressed={o.id === selected} className={`block w-full rounded border p-2 text-left text-sm ${o.id === selected ? 'border-warning bg-panel' : 'border-navy'}`}>
              <span className="block truncate font-semibold">{o.codename}</span>
              <span className="block text-xs text-slate-400">{OP_STATUS[o.status]} · zadania {done}/{o.tasks.length}</span>
              <progress className="h-1 w-full" value={done} max={o.tasks.length || 1} />
            </button>
          )
        })}
      </div>

      {op ? (
        <div className="min-w-0 flex-1 space-y-3">
          <div className="flex flex-wrap gap-2">
            <input className={`${field} flex-1 font-semibold`} aria-label="Kryptonim" value={op.codename} onChange={(e) => change({ codename: e.target.value })} />
            <select className={field} aria-label="Status operacji" value={op.status} onChange={(e) => change({ status: e.target.value as OperationPlan['status'] })}>
              {Object.entries(OP_STATUS).map(([id, label]) => (
                <option key={id} value={id}>{label}</option>
              ))}
            </select>
            <input className={field} aria-label="Etykieta" value={op.classificationLabel} onChange={(e) => change({ classificationLabel: e.target.value })} />
            <label className="text-xs">
              Godzina H (Zulu)
              <input className={`${field} ml-1`} type="datetime-local" value={op.hHour.slice(0, 16)} onChange={(e) => e.target.value && change({ hHour: new Date(`${e.target.value}Z`).toISOString() })} />
            </label>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" className={button} onClick={() => download(`${op.codename}.txt`, toText(op), 'text/plain;charset=utf-8')}>Eksportuj .txt</button>
            <button type="button" className={button} onClick={() => download(`${op.codename}.json`, JSON.stringify(op, null, 2), 'application/json')}>Eksportuj .json</button>
            <button type="button" className={button} onClick={() => void copy(toText(op))}>Kopiuj</button>
            <button type="button" className={button} onClick={() => duplicate(op)}>Duplikuj</button>
            <button type="button" className={`${button} text-hostile`} onClick={() => remove(op)}>Usuń</button>
            <span role="status" className="text-sm text-warning">{message}</span>
          </div>
          <details className="rounded border border-navy p-2 text-sm">
            <summary>Przypisane jednostki: {linked.length}</summary>
            {units.map((u) => (
              <label key={u.id} className="mt-1 flex gap-2">
                <input type="checkbox" checked={op.linkedUnitIds.includes(u.id)} onChange={(e) => change({ linkedUnitIds: e.target.checked ? [...op.linkedUnitIds, u.id] : op.linkedUnitIds.filter((id) => id !== u.id) })} />
                {u.name}
              </label>
            ))}
            {!units.length && <p className="mt-1 text-slate-400">Najpierw dodaj jednostki na mapie.</p>}
            <a href="#map" className="mt-2 inline-block underline">Pokaż w module Mapa</a>
          </details>
          <div className="flex flex-wrap gap-1 border-b border-navy">
            {Object.entries(TABS).map(([id, label]) => (
              <button key={id} type="button" aria-pressed={tab === id} onClick={() => setTab(id as keyof typeof TABS)} className={`rounded-t px-3 py-2 text-sm ${tab === id ? 'bg-navy' : 'text-slate-400'}`}>{label}</button>
            ))}
          </div>
          {tab === 'opord' && <OpordTab op={op} onChange={change} />}
          {tab === 'timeline' && <TimelineTab op={op} onChange={change} />}
          {tab === 'tasks' && <TasksTab key={op.id} op={op} onChange={change} />}
        </div>
      ) : (
        <p className="text-slate-400">Brak wybranej operacji.</p>
      )}
    </div>
  )
}
