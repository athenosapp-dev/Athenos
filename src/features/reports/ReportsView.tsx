import { useState } from 'react'
import { useLocalStorage } from '../../hooks/useLocalStorage'
import { download } from '../operations/export'
import { emptyReport, isReports, PRIORITIES, STATUSES, toRadio, TYPES, type IntelReport } from './model'
import ReportForm from './ReportForm'

const field = 'min-w-0 rounded border border-navy bg-base p-2 text-sm'
const button = 'rounded border border-navy px-2 py-1 text-xs'
const BADGE = { low: 'bg-slate-600', medium: 'bg-navy', high: 'bg-warning text-black', critical: 'bg-hostile text-black' }

export default function ReportsView() {
  const [reports, setReports] = useLocalStorage<IntelReport[]>('athenos_reports_v1', [], isReports)
  const [editing, setEditing] = useState<IntelReport | null>(null)
  const [filters, setFilters] = useState({ type: '', priority: '', status: '', query: '' })
  const [toast, setToast] = useState('')

  const notify = (message: string) => {
    setToast(message)
    setTimeout(() => setToast(''), 2500)
  }

  const save = (report: IntelReport) => {
    const next = reports.some((r) => r.id === report.id) ? reports.map((r) => (r.id === report.id ? report : r)) : [...reports, report]
    // Zapis przed zamknięciem formularza, żeby nie zgubić raportu przy pełnej pamięci
    try {
      localStorage.setItem('athenos_reports_v1', JSON.stringify(next))
    } catch {
      return notify('Brak miejsca w pamięci – usuń załączniki')
    }
    setReports(next)
    setEditing(null)
    notify('Raport zapisany')
  }

  const copy = async (report: IntelReport) => {
    try {
      await navigator.clipboard.writeText(toRadio(report))
      notify('Meldunek skopiowany')
    } catch {
      notify('Nie udało się skopiować')
    }
  }

  const query = filters.query.trim().toLowerCase()
  const visible = reports
    .filter(
      (r) =>
        (!filters.type || r.reportType === filters.type) &&
        (!filters.priority || r.priority === filters.priority) &&
        (!filters.status || r.status === filters.status) &&
        `${r.title}\n${toRadio(r)}`.toLowerCase().includes(query),
    )
    .sort((a, b) => b.time.localeCompare(a.time))

  const filter = (key: 'type' | 'priority' | 'status', label: string, options: Record<string, string>) => (
    <select className={field} aria-label={label} value={filters[key]} onChange={(e) => setFilters({ ...filters, [key]: e.target.value })}>
      <option value="">{label}: wszystkie</option>
      {Object.entries(options).map(([id, name]) => (
        <option key={id} value={id}>{name}</option>
      ))}
    </select>
  )

  return (
    <div className="mx-auto max-w-4xl space-y-3 p-4">
      {editing ? (
        <ReportForm key={editing.id} report={editing} onSave={save} onCancel={() => setEditing(null)} />
      ) : (
        <>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => setEditing(emptyReport())} className="rounded bg-navy px-3 py-2 text-sm">Nowy raport</button>
            <input className={`${field} flex-1`} placeholder="Szukaj" aria-label="Szukaj" value={filters.query} onChange={(e) => setFilters({ ...filters, query: e.target.value })} />
            {filter('type', 'Typ', TYPES)}
            {filter('priority', 'Priorytet', PRIORITIES)}
            {filter('status', 'Status', STATUSES)}
          </div>
          <div className="flex flex-wrap items-center gap-2 text-sm text-slate-400">
            Raporty: {visible.length} z {reports.length}
            <button type="button" className={button} disabled={!visible.length} onClick={() => download('raporty.txt', visible.map(toRadio).join('\n\n'), 'text/plain;charset=utf-8')}>Eksport listy .txt</button>
            <button type="button" className={button} disabled={!visible.length} onClick={() => download('raporty.json', JSON.stringify(visible, null, 2), 'application/json')}>Eksport listy .json</button>
          </div>
          {visible.map((r) => (
            <article key={r.id} className="space-y-2 rounded border border-navy bg-panel p-3">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className={`rounded px-2 py-1 font-bold ${BADGE[r.priority]}`}>{PRIORITIES[r.priority]}</span>
                <span className="rounded border border-navy px-2 py-1 font-mono">{r.sourceReliability}{r.infoCredibility}</span>
                <span>{TYPES[r.reportType]}</span>
                <span className="font-mono text-slate-400">{r.time.slice(0, 16).replace('T', ' ')}Z</span>
              </div>
              <h2 className="font-semibold">{r.title}</h2>
              <pre className="overflow-x-auto text-xs whitespace-pre-wrap text-slate-300">{toRadio(r)}</pre>
              <div className="flex flex-wrap gap-2">
                <select className={field} aria-label="Status raportu" value={r.status} onChange={(e) => setReports((all) => all.map((x) => (x.id === r.id ? { ...x, status: e.target.value as IntelReport['status'] } : x)))}>
                  {Object.entries(STATUSES).map(([id, name]) => (
                    <option key={id} value={id}>{name}</option>
                  ))}
                </select>
                <button type="button" className={button} onClick={() => void copy(r)}>Kopiuj jako meldunek radiowy</button>
                <button type="button" className={button} onClick={() => download(`${r.title}.txt`, toRadio(r), 'text/plain;charset=utf-8')}>.txt</button>
                <button type="button" className={button} onClick={() => download(`${r.title}.json`, JSON.stringify(r, null, 2), 'application/json')}>.json</button>
                <button type="button" className={button} onClick={() => setEditing(r)}>Edytuj</button>
                <button type="button" className={`${button} text-hostile`} onClick={() => window.confirm(`Usunąć "${r.title}"?`) && setReports((all) => all.filter((x) => x.id !== r.id))}>Usuń</button>
              </div>
            </article>
          ))}
        </>
      )}
      <div role="status" className="fixed right-4 bottom-4 z-[2000]">
        {toast && <div className="rounded border border-warning bg-panel px-4 py-2 text-sm">{toast}</div>}
      </div>
    </div>
  )
}
