import { ChevronDown, ChevronUp } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useThemeMode } from '../ThemeModeContext'

const LOCAL = Intl.DateTimeFormat().resolvedOptions().timeZone
const ZONES: string[] = (Intl as unknown as { supportedValuesOf?: (k: string) => string[] }).supportedValuesOf?.('timeZone') ?? []
const label = (zone: string) => (zone === 'UTC' ? 'Zulu' : zone === LOCAL ? `Lokalny (${zone})` : zone)
const format = (date: Date, zone: string) => date.toLocaleTimeString('pl-PL', { timeZone: zone, hourCycle: 'h23' })

function readClock(): { shown: string; extra: string[] } {
  try {
    const value = JSON.parse(localStorage.getItem('athenos_clock_v1') ?? 'null')
    if (typeof value?.shown === 'string' && Array.isArray(value.extra)) {
      ;[value.shown, ...value.extra].forEach((z) => format(new Date(), z))
      return value
    }
  } catch {
    // uszkodzony zapis: wartości domyślne
  }
  return { shown: 'UTC', extra: [] }
}

export default function TopBar({ demo }: { demo: string | null }) {
  const [now, setNow] = useState(() => new Date())
  const [clock, setClock] = useState(readClock)
  const [open, setOpen] = useState(false)

  const { redLight, toggle } = useThemeMode()

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])

  useEffect(() => {
    localStorage.setItem('athenos_clock_v1', JSON.stringify(clock))
  }, [clock])

  const zones = [...new Set(['UTC', LOCAL, ...clock.extra])]

  return (
    <header className="relative z-[2000] flex h-14 shrink-0 items-center justify-between gap-2 border-b border-navy bg-panel px-2 sm:px-4">
      <span className="flex shrink-0 items-center gap-2 text-lg font-bold tracking-[0.3em]">
        <img src="logo.svg" alt="" className="h-9 w-9" />
        <span className="hidden md:inline">ATHENOS</span>
        {demo && <a href="#settings" title={demo} className="rounded bg-warning px-2 text-xs text-black">DEMO</a>}
      </span>
      <button type="button" onClick={toggle} aria-pressed={redLight} className={`shrink-0 rounded border border-navy px-2 py-1 text-xs font-bold ${redLight ? 'bg-warning text-black' : ''}`}>
        RED-LIGHT
      </button>
      <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} className="flex min-w-0 items-center gap-1 font-mono tabular-nums">
        <span className="text-lg text-warning">{format(now, clock.shown)}{clock.shown === 'UTC' ? 'Z' : ''}</span>
        {open ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
      </button>
      {open && (
        <div className="absolute top-14 right-0 max-h-[70vh] w-72 max-w-full overflow-auto border border-navy bg-panel p-2 text-sm">
          {zones.map((z) => (
            <button key={z} type="button" aria-pressed={z === clock.shown} onClick={() => setClock({ ...clock, shown: z })} className={`flex w-full justify-between gap-2 rounded p-2 text-left ${z === clock.shown ? 'bg-navy text-white' : ''}`}>
              <span className="min-w-0 break-words">{label(z)}</span>
              <span className="font-mono">{format(now, z)}</span>
            </button>
          ))}
          <select aria-label="Dodaj strefę czasową" value="" onChange={(e) => setClock({ shown: e.target.value, extra: [...clock.extra, e.target.value] })} className="mt-2 w-full rounded border border-navy bg-panel p-2">
            <option value="">Dodaj strefę…</option>
            {ZONES.map((z) => (
              <option key={z}>{z}</option>
            ))}
          </select>
          {clock.extra.length > 0 && (
            <button type="button" onClick={() => setClock({ shown: 'UTC', extra: [] })} className="p-2 text-slate-400">Usuń dodane strefy</button>
          )}
        </div>
      )}
    </header>
  )
}
