import { useState } from 'react'
import { useLocalStorage } from '../../hooks/useLocalStorage'

type Entry = { id: string; time: string; text: string }

const isEntries = (v: unknown): v is Entry[] =>
  Array.isArray(v) && v.every((e) => typeof e?.id === 'string' && typeof e?.time === 'string' && typeof e?.text === 'string')

export default function WatchLog() {
  const [entries, setEntries] = useLocalStorage<Entry[]>('athenos_watchlog_v1', [], isEntries)
  const [text, setText] = useState('')

  const add = () => {
    if (!text.trim()) return
    setEntries([{ id: crypto.randomUUID(), time: new Date().toISOString(), text: text.trim() }, ...entries])
    setText('')
  }

  return (
    <section className="space-y-3 p-4">
      <h2 className="text-lg font-semibold">Dziennik dyżuru</h2>
      <div className="flex gap-2">
        <input
          className="min-w-0 flex-1 rounded border border-gray-600 bg-transparent px-3 py-2"
          aria-label="Treść wpisu"
          placeholder="Nowy wpis"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && add()}
        />
        <button type="button" className="rounded border border-gray-600 px-4 py-2" onClick={add}>
          Dodaj
        </button>
      </div>
      <ul className="space-y-2">
        {entries.map((e) => (
          <li key={e.id} className="rounded border border-gray-700 p-2">
            <time className="block text-xs opacity-70">{e.time.slice(0, 16).replace('T', ' ')}Z</time>
            <span className="break-words">{e.text}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}
