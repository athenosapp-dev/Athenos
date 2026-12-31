import { useState } from 'react'
import CheatSheets from './CheatSheets'
import Library from './Library'
import Tutorial from './Tutorial'

const TABS = { cards: 'Karty', library: 'Procedury i artykuły', tutorial: 'Samouczek' } as const

export default function AcademyView() {
  const [tab, setTab] = useState<keyof typeof TABS>('cards')
  const [toast, setToast] = useState('')

  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setToast('Skopiowano')
    } catch {
      setToast('Nie udało się skopiować')
    }
    setTimeout(() => setToast(''), 2000)
  }

  return (
    <div className="mx-auto max-w-4xl space-y-3 p-4">
      <div className="flex flex-wrap gap-1 border-b border-navy">
        {Object.entries(TABS).map(([id, label]) => (
          <button key={id} type="button" aria-pressed={tab === id} onClick={() => setTab(id as keyof typeof TABS)} className={`rounded-t px-3 py-2 text-sm ${tab === id ? 'bg-navy' : 'text-slate-400'}`}>{label}</button>
        ))}
      </div>
      {tab === 'cards' && <CheatSheets onCopy={(text) => void copy(text)} />}
      {tab === 'library' && <Library />}
      {tab === 'tutorial' && <Tutorial />}
      <div role="status" className="fixed right-4 bottom-4">
        {toast && <div className="rounded border border-warning bg-panel px-4 py-2 text-sm">{toast}</div>}
      </div>
    </div>
  )
}
