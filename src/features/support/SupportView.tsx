import { useEffect, useState } from 'react'
import { useLocalStorage } from '../../hooks/useLocalStorage'
import { toMgrs } from '../../map/coords'
import LocationPicker from '../reports/LocationPicker'
import { FIELDS, isRequests, KINDS, missing, STATUSES, toRadio, type SupportRequest } from './model'

type Kind = keyof typeof KINDS

interface Prefill {
  kind?: Kind
  lat: number
  lng: number
  fields: Record<string, string>
}

// Wezwanie przygotowane w logistyce lub w karcie rannego
function readPrefill(): Prefill | null {
  try {
    const value = JSON.parse(sessionStorage.getItem('athenos_resupply_prefill') ?? 'null')
    return value && Number.isFinite(value.lat) && Number.isFinite(value.lng) && value.fields ? value : null
  } catch {
    return null
  }
}
const field = 'mt-1 w-full min-w-0 rounded border border-navy bg-base p-2 text-sm'
const button = 'rounded border border-navy px-3 py-2 text-sm'

export default function SupportView() {
  const [requests, setRequests] = useLocalStorage<SupportRequest[]>('athenos_support_v1', [], isRequests)
  const [prefill] = useState(readPrefill)
  const [kind, setKind] = useState<Kind>(prefill ? (prefill.kind === 'medevac' ? 'medevac' : 'resupply') : 'medevac')
  const [fields, setFields] = useState<Record<string, string>>(prefill?.fields ?? {})
  const [at, setAt] = useState<{ lat: number; lng: number } | null>(prefill ? { lat: prefill.lat, lng: prefill.lng } : null)

  useEffect(() => sessionStorage.removeItem('athenos_resupply_prefill'), [])
  const [errors, setErrors] = useState<string[]>([])
  const [toast, setToast] = useState('')
  const draft = { kind, fields, mgrs: at ? toMgrs(at.lat, at.lng) : '', createdAt: new Date().toISOString() }

  const notify = (message: string) => {
    setToast(message)
    setTimeout(() => setToast(''), 2500)
  }

  const reset = (next: Kind) => {
    setKind(next)
    setFields({})
    setAt(null)
    setErrors([])
  }

  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      notify('Meldunek skopiowany')
    } catch {
      notify('Nie udało się skopiować')
    }
  }

  const save = () => {
    const problems = missing(kind, fields, at !== null)
    setErrors(problems)
    if (problems.length || !at) return
    setRequests((all) => [{ ...draft, ...at, id: `${Date.now()}`, status: 'new' }, ...all])
    reset(kind)
    notify('Zapisano w rejestrze')
  }

  return (
    <div className="mx-auto max-w-4xl space-y-3 p-4">
      <p className="rounded border border-warning p-2 text-sm text-warning">
        Aplikacja niczego nie wysyła. Wezwanie nadaj przez radio lub telefon (w cywilu 112).
      </p>
      <div className="flex flex-wrap gap-1">
        {Object.entries(KINDS).map(([id, label]) => (
          <button key={id} type="button" aria-pressed={kind === id} onClick={() => reset(id as Kind)} className={`${button} ${kind === id ? 'bg-navy' : ''}`}>{label}</button>
        ))}
      </div>
      <div className="grid gap-2 sm:grid-cols-2">
        {Object.entries(FIELDS[kind]).map(([key, label]) => (
          <label key={key} className="block text-sm">
            {label}
            <input className={field} value={fields[key] ?? ''} onChange={(e) => setFields({ ...fields, [key]: e.target.value })} />
          </label>
        ))}
      </div>
      <p className="text-sm">{kind === 'medevac' ? '1. ' : ''}Wskaż lokalizację na mapie: <span className="font-mono">{draft.mgrs || '-'}</span></p>
      {/* key czyści znacznik po zmianie typu lub zapisie */}
      <LocationPicker key={`${kind}-${requests.length}`} lat={at?.lat ?? null} lng={at?.lng ?? null} onPick={(lat, lng) => setAt({ lat, lng })} />
      <pre className="rounded border border-navy bg-panel p-3 text-xs whitespace-pre-wrap">{toRadio(draft)}</pre>
      {errors.length > 0 && <p role="alert" className="text-sm text-hostile">Uzupełnij: {errors.join(', ')}</p>}
      <div className="flex flex-wrap gap-2">
        <button type="button" className="rounded bg-navy px-3 py-2 text-sm" onClick={save}>Zapisz w rejestrze wsparcia</button>
        <button type="button" className={button} onClick={() => void copy(toRadio(draft))}>Kopiuj do schowka</button>
      </div>
      <h2 className="pt-3 font-semibold">Rejestr wsparcia ({requests.length})</h2>
      {requests.map((r) => (
        <article key={r.id} className="space-y-2 rounded border border-navy bg-panel p-3">
          <pre className="text-xs whitespace-pre-wrap">{toRadio(r)}</pre>
          <div className="flex flex-wrap gap-2">
            <select className="rounded border border-navy bg-base p-2 text-sm" aria-label="Status wezwania" value={r.status} onChange={(e) => setRequests((all) => all.map((x) => (x.id === r.id ? { ...x, status: e.target.value as SupportRequest['status'] } : x)))}>
              {Object.entries(STATUSES).map(([id, label]) => (
                <option key={id} value={id}>{label}</option>
              ))}
            </select>
            <button type="button" className={button} onClick={() => void copy(toRadio(r))}>Kopiuj</button>
            <button type="button" className={`${button} text-hostile`} onClick={() => window.confirm('Usunąć wezwanie?') && setRequests((all) => all.filter((x) => x.id !== r.id))}>Usuń</button>
          </div>
        </article>
      ))}
      <div role="status" className="fixed right-4 bottom-4 z-[2000]">
        {toast && <div className="rounded border border-warning bg-panel px-4 py-2 text-sm">{toast}</div>}
      </div>
    </div>
  )
}
