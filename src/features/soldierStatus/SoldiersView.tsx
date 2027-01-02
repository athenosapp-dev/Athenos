import { useEffect, useState } from 'react'
import { useLocalStorage } from '../../hooks/useLocalStorage'
import type { UnitMarker } from '../../types'
import BodyMap from './BodyMap'
import { BLOOD, COUNTERS, IFAK, INJURIES, isSoldiers, newSoldier, severity, SEX, shortages, SLOTS, SLOT_STATUS, ZONES, type Injury, type Sex, type Soldier, type Zone } from './model'

const TABS = { medical: 'Stan medyczny', board: 'Tablica medyka', loadout: 'Ekwipunek' } as const
const field = 'mt-1 w-full min-w-0 rounded border border-navy bg-base p-2 text-sm'
const button = 'rounded border border-navy px-3 py-2 text-sm'

const elapsed = (from: string, now: number) => {
  const seconds = Math.max(0, Math.floor((now - Date.parse(from)) / 1000))
  return `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`
}

function readUnits(): UnitMarker[] {
  try {
    const stored: unknown = JSON.parse(localStorage.getItem('athenos_units_v1') ?? '[]')
    return Array.isArray(stored) ? stored.filter((u) => u && typeof u.id === 'string' && u.affiliation === 'friendly') : []
  } catch {
    return []
  }
}

export default function SoldiersView() {
  const [soldiers, setSoldiers] = useLocalStorage<Soldier[]>('athenos_soldiers_v1', [], isSoldiers)
  const [selected, setSelected] = useState(soldiers[0]?.id ?? '')
  const [tab, setTab] = useState<keyof typeof TABS>('medical')
  const [onlyWounded, setOnlyWounded] = useState(false)
  const [message, setMessage] = useState('')
  const [now, setNow] = useState(Date.now)
  const [units] = useState(readUnits)
  const soldier = soldiers.find((s) => s.id === selected)

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [])

  const change = (patch: Partial<Soldier>) => {
    setMessage('')
    setSoldiers((all) => all.map((s) => (s.id === selected ? { ...s, ...patch } : s)))
  }

  const add = (sex: Sex) => {
    const next = newSoldier(soldiers.length + 1, sex)
    setSoldiers((all) => [...all, next])
    setSelected(next.id)
    if (tab === 'board') setTab('medical')
  }

  const cycle = (zone: Zone) => {
    if (!soldier) return
    const order = Object.keys(INJURIES) as Injury[]
    const current = soldier.injuries[zone] ?? 'ok'
    change({ injuries: { ...soldier.injuries, [zone]: order[(order.indexOf(current) + 1) % order.length] } })
  }

  const alertMedic = () => {
    const unit = units.find((u) => u.id === soldier?.unitId)
    change({ alertAt: new Date().toISOString(), alertMgrs: unit?.mgrs ?? '' })
    setMessage(unit ? 'Dodano do tablicy medyka' : 'Dodano bez pozycji: przypisz jednostkę z mapy')
  }

  const copy = async (text: string) => {
    if (!text) return setMessage('Brak braków do zgłoszenia')
    try {
      await navigator.clipboard.writeText(text)
      setMessage('Lista braków skopiowana')
    } catch {
      setMessage('Nie udało się skopiować')
    }
  }

  const board = soldiers
    .filter((s) => !onlyWounded || severity(s) > 0)
    .sort((a, b) => severity(b) - severity(a) || (b.alertAt || '').localeCompare(a.alertAt || ''))

  return (
    <div className="mx-auto max-w-4xl space-y-3 p-4">
      <p className="text-xs text-warning">Tylko fikcyjne dane. Zapis jest niezaszyfrowany, dopóki nie użyjesz blokady, a alerty nie są nigdzie wysyłane.</p>
      <div className="flex flex-wrap gap-1 border-b border-navy">
        {Object.entries(TABS).map(([id, label]) => (
          <button key={id} type="button" aria-pressed={tab === id} onClick={() => setTab(id as keyof typeof TABS)} className={`rounded-t px-3 py-2 text-sm ${tab === id ? 'bg-navy' : 'text-slate-400'}`}>{label}</button>
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        {tab !== 'board' && (
          <select className="rounded border border-navy bg-base p-2 text-sm" aria-label="Profil" value={selected} onChange={(e) => { setSelected(e.target.value); setMessage('') }}>
            {!soldier && <option value="">Brak profilu</option>}
            {soldiers.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        )}
        <button type="button" className="rounded bg-navy px-3 py-2 text-sm" onClick={() => add('m')}>Dodaj mężczyznę</button>
        <button type="button" className="rounded bg-navy px-3 py-2 text-sm" onClick={() => add('f')}>Dodaj kobietę</button>
        {tab === 'board' && (
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={onlyWounded} onChange={(e) => setOnlyWounded(e.target.checked)} /> Tylko ranni
          </label>
        )}
      </div>
      <p role="status" className="text-sm text-warning">{message}</p>

      {tab === 'board' &&
        board.map((s) => (
          <button key={s.id} type="button" onClick={() => { setSelected(s.id); setTab('medical') }} className="flex w-full items-center gap-3 rounded border border-navy bg-panel p-3 text-left text-sm">
            <BodyMap injuries={s.injuries} sex={s.sex} className="h-24 w-20 shrink-0" />
            <span className="rounded border-2 border-hostile px-2 py-1 text-lg font-bold">{s.blood}</span>
            <span className="min-w-0 flex-1">
              <span className="block font-semibold">{s.name}</span>
              <span className="block">
                {Object.entries(s.injuries).filter(([, i]) => i !== 'ok').map(([z, i]) => `${ZONES[z as Zone]}: ${INJURIES[i!].label}`).join('; ') || 'Bez urazów'}
              </span>
              {s.tourniquetAt && <span className="block font-mono text-hostile">Staza {elapsed(s.tourniquetAt, now)}</span>}
              {s.alertAt && <span className="block text-warning">Alert {s.alertAt.slice(11, 16)}Z · {s.alertMgrs || 'brak pozycji'}</span>}
            </span>
          </button>
        ))}

      {soldier && tab === 'medical' && (
        <div className="flex flex-col gap-4 sm:flex-row">
          <div className="sm:w-80">
            <BodyMap injuries={soldier.injuries} sex={soldier.sex} onPick={cycle} className="mx-auto w-full max-w-sm" />
            <p className="text-center text-xs text-slate-400">Dotknij części ciała, aby zmienić stan.</p>
          </div>
          <div className="flex-1 space-y-2">
            {(Object.keys(ZONES) as Zone[]).filter((z) => (soldier.injuries[z] ?? 'ok') !== 'ok').map((zone) => (
              <label key={zone} className="block text-xs">
                {ZONES[zone]}
                <select className={field} value={soldier.injuries[zone]} onChange={(e) => change({ injuries: { ...soldier.injuries, [zone]: e.target.value as Injury } })}>
                  {Object.entries(INJURIES).map(([id, i]) => <option key={id} value={id}>{i.label}</option>)}
                </select>
              </label>
            ))}
            <select className={field} aria-label="Dodaj uraz" value="" onChange={(e) => change({ injuries: { ...soldier.injuries, [e.target.value]: 'minor' } })}>
              <option value="">Dodaj uraz z listy…</option>
              {Object.entries(ZONES).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
            </select>
            <div className="grid grid-cols-2 gap-2">
              <label className="block text-xs">
                Płeć
                <select className={field} value={soldier.sex ?? 'm'} onChange={(e) => change({ sex: e.target.value as Sex })}>
                  {Object.entries(SEX).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
                </select>
              </label>
              <label className="block text-xs">
                Grupa krwi
                <select className={field} value={soldier.blood} onChange={(e) => change({ blood: e.target.value })}>
                  {BLOOD.map((b) => <option key={b}>{b}</option>)}
                </select>
              </label>
            </div>
            <label className="block text-sm">Nazwa / kryptonim<input className={field} value={soldier.name} onChange={(e) => change({ name: e.target.value })} /></label>
            <label className="block text-sm">Alergie<input className={field} value={soldier.allergies} onChange={(e) => change({ allergies: e.target.value })} /></label>
            <label className="block text-sm">Notatki dla medyka<textarea className={field} rows={2} value={soldier.notes} onChange={(e) => change({ notes: e.target.value })} /></label>
            <label className="block text-sm">
              Jednostka na mapie
              <select className={field} value={soldier.unitId} onChange={(e) => change({ unitId: e.target.value })}>
                <option value="">Nie przypisano</option>
                {units.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
              </select>
            </label>
            <div className="flex flex-wrap items-center gap-2">
              {soldier.tourniquetAt ? (
                <>
                  <span className="font-mono text-2xl text-hostile">{elapsed(soldier.tourniquetAt, now)}</span>
                  <button type="button" className={button} onClick={() => window.confirm('Skasować licznik stazy?') && change({ tourniquetAt: '' })}>Skasuj licznik</button>
                </>
              ) : (
                <button type="button" className={button} onClick={() => change({ tourniquetAt: new Date().toISOString() })}>Założono stazę</button>
              )}
              <button type="button" className="rounded bg-navy px-3 py-2 text-sm" onClick={alertMedic}>Dodaj alert dla medyka</button>
              {soldier.alertAt && <button type="button" className={button} onClick={() => change({ alertAt: '', alertMgrs: '' })}>Zamknij alert</button>}
              <button type="button" className={`${button} text-hostile`} onClick={() => {
                if (!window.confirm(`Usunąć profil "${soldier.name}"?`)) return
                setSoldiers((all) => all.filter((s) => s.id !== soldier.id))
                setSelected(soldiers.find((s) => s.id !== soldier.id)?.id ?? '')
              }}>Usuń profil</button>
            </div>
          </div>
        </div>
      )}

      {soldier && tab === 'loadout' && (
        <div className="space-y-3">
          {Object.entries(SLOTS).map(([key, label]) => {
            const slot = soldier.slots[key] ?? { item: '', weight: 0, status: 'missing' }
            const set = (patch: Partial<typeof slot>) => change({ slots: { ...soldier.slots, [key]: { ...slot, ...patch } } })
            return (
              <div key={key} className="flex flex-wrap items-center gap-2 rounded border border-navy p-2 text-sm">
                <span className="w-36 font-semibold">{label}</span>
                <input className="min-w-0 flex-1 rounded border border-navy bg-base p-2" aria-label={`${label}: przedmiot`} value={slot.item} onChange={(e) => set({ item: e.target.value })} />
                <input className="w-20 rounded border border-navy bg-base p-2" type="number" min={0} step={0.1} aria-label={`${label}: waga kg`} value={slot.weight} onChange={(e) => set({ weight: Math.max(0, Number(e.target.value)) })} />
                kg
                <select className="rounded border border-navy bg-base p-2" aria-label={`${label}: stan`} value={slot.status} onChange={(e) => set({ status: e.target.value as keyof typeof SLOT_STATUS })}>
                  {Object.entries(SLOT_STATUS).map(([id, name]) => <option key={id} value={id}>{name}</option>)}
                </select>
              </div>
            )
          })}
          <p className="text-lg">Waga całkowita: <b>{Object.values(soldier.slots).reduce((sum, s) => sum + (s.status === 'missing' ? 0 : s.weight), 0).toFixed(1)} kg</b></p>
          <div className="grid gap-2 sm:grid-cols-3">
            {Object.entries(COUNTERS).map(([key, label]) => (
              <fieldset key={key} className="rounded border border-navy p-2 text-sm">
                <legend>{label}: stan / maks.</legend>
                <div className="flex gap-2">
                  {(['current', 'max'] as const).map((part) => (
                    <input key={part} className={field} type="number" min={0} aria-label={`${label} ${part === 'max' ? 'maks.' : 'stan'}`} value={soldier.counters[key]?.[part] ?? 0} onChange={(e) => change({ counters: { ...soldier.counters, [key]: { ...(soldier.counters[key] ?? { current: 0, max: 0 }), [part]: Math.max(0, Number(e.target.value)) } } })} />
                  ))}
                </div>
              </fieldset>
            ))}
          </div>
          <fieldset className="flex flex-wrap gap-4 rounded border border-navy p-2 text-sm">
            <legend>Zawartość IFAK</legend>
            {Object.entries(IFAK).map(([id, label]) => (
              <label key={id} className="flex gap-2">
                <input type="checkbox" checked={soldier.ifak.includes(id)} onChange={(e) => change({ ifak: e.target.checked ? [...soldier.ifak, id] : soldier.ifak.filter((x) => x !== id) })} />
                {label}
              </label>
            ))}
          </fieldset>
          <button type="button" className="rounded bg-navy px-3 py-2 text-sm" onClick={() => void copy(shortages(soldier))}>Kopiuj braki do RESUPPLY</button>
        </div>
      )}
      {!soldier && tab !== 'board' && <p className="text-slate-400">Dodaj profil, aby zacząć.</p>}
    </div>
  )
}
