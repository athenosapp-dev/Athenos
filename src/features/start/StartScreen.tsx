import { useState } from 'react'
import { ROLES, setSession, applyDemoStorage, type Role, type Session } from '../../store'
import { seedDemo } from './demoData'

const button = 'w-full rounded border border-navy bg-panel p-4 text-left hover:bg-navy/40'

export default function StartScreen({ onStart }: { onStart: (s: Session) => void }) {
  const [demo, setDemo] = useState(false)

  const start = (session: Session) => {
    setSession(session)
    if (session.mode === 'demo') {
      applyDemoStorage()
      seedDemo(session.role)
    }
    onStart(session)
  }

  return (
    <main className="flex h-full flex-col items-center overflow-auto p-6">
      <div className="my-auto flex w-full max-w-sm flex-col gap-3">
        <img src="logo.svg" alt="" className="mx-auto h-28 w-28" />
        <h1 className="mb-3 text-center text-2xl font-bold tracking-[0.3em]">ATHENOS</h1>
        {!demo ? (
          <>
            <button type="button" className={button} onClick={() => setDemo(true)}>
              <strong>DEMO</strong>
              <span className="block text-sm text-slate-400">Ćwiczebne okopy i jednostki, wybór roli</span>
            </button>
            <button type="button" className={button} onClick={() => start({ mode: 'live' })}>
              <strong>LIVE</strong>
              <span className="block text-sm text-slate-400">Własne dane, zapisane na tym urządzeniu</span>
            </button>
          </>
        ) : (
          <>
            <h2 className="text-center text-sm text-slate-400">Kim jesteś?</h2>
            {(Object.keys(ROLES) as Role[]).map((role) => (
              <button key={role} type="button" className={button} onClick={() => start({ mode: 'demo', role })}>
                <strong>{ROLES[role].label}</strong>
                <span className="block text-sm text-slate-400">{ROLES[role].info}</span>
              </button>
            ))}
            <button type="button" className="p-2 text-sm text-slate-400" onClick={() => setDemo(false)}>← Wstecz</button>
          </>
        )}
      </div>
    </main>
  )
}
