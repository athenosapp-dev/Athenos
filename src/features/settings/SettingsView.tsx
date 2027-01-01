import { useState } from 'react'
import { install } from '../../install'
import { endSession, ROLES, type Session } from '../../store'
import { seedDemo } from '../start/demoData'

export type Side = 'left' | 'right'

const button = 'rounded border border-navy px-4 py-3 text-sm'
const HELP = 'Przeglądarka nie pokazała okna instalacji (albo aplikacja jest już zainstalowana). Android: menu ⋮ → „Zainstaluj aplikację”. iPhone (Safari): Udostępnij → „Do ekranu początkowego”. Komputer (Chrome/Edge): ikona instalacji w pasku adresu.'

export default function SettingsView({ session, side, onSide }: { session: Session; side: Side; onSide: (s: Side) => void }) {
  const [message, setMessage] = useState('')

  return (
    <div className="mx-auto flex max-w-lg flex-col gap-6 p-4">
      <h1 className="text-xl font-bold">Ustawienia</h1>

      <section className="flex flex-col gap-2">
        <h2 className="font-bold">Aplikacja</h2>
        <button type="button" className={`${button} bg-navy`} onClick={async () => setMessage((await install()) ? '' : HELP)}>
          Pobierz aplikację
        </button>
        {message && <p role="status" className="text-sm text-slate-400">{message}</p>}
      </section>

      <section className="flex flex-col gap-2">
        <h2 className="font-bold">Pasek boczny</h2>
        <div className="flex gap-2">
          {(['left', 'right'] as const).map((s) => (
            <button key={s} type="button" aria-pressed={side === s} className={`${button} flex-1 ${side === s ? 'bg-navy' : ''}`} onClick={() => onSide(s)}>
              {s === 'left' ? 'Po lewej' : 'Po prawej'}
            </button>
          ))}
        </div>
      </section>

      <section className="flex flex-col gap-2">
        <h2 className="font-bold">Tryb: {session.mode === 'demo' ? `Demo – ${ROLES[session.role].label}` : 'Live'}</h2>
        <button type="button" className={button} onClick={endSession}>Zmień tryb lub rolę</button>
        {session.mode === 'demo' && (
          <button type="button" className={button} onClick={() => { seedDemo(session.role, true); location.reload() }}>
            Przywróć dane demo
          </button>
        )}
      </section>
    </div>
  )
}
