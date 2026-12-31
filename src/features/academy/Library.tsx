import { useState, type FormEvent } from 'react'
import { useLocalStorage } from '../../hooks/useLocalStorage'
import { ARTICLES, CATEGORIES, type Article } from './content'

const field = 'w-full min-w-0 rounded border border-navy bg-base p-2 text-sm'

const isNotes = (value: unknown): value is Article[] =>
  Array.isArray(value) && value.every((n) => n && [n.id, n.title, n.body, n.category].every((v) => typeof v === 'string'))

export default function Library() {
  const [notes, setNotes] = useLocalStorage<Article[]>('athenos_notes_v1', [], isNotes)
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('')
  const [draft, setDraft] = useState<Article | null>(null)
  const q = query.trim().toLowerCase()
  const visible = [...notes, ...ARTICLES].filter(
    (a) => (!category || a.category === category) && `${a.title}\n${a.body}`.toLowerCase().includes(q),
  )

  const save = (event: FormEvent) => {
    event.preventDefault()
    if (!draft || !draft.title.trim()) return
    setNotes((all) => (all.some((n) => n.id === draft.id) ? all.map((n) => (n.id === draft.id ? draft : n)) : [draft, ...all]))
    setDraft(null)
    setQuery('')
    setCategory('')
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        <input className={`${field} sm:w-64`} placeholder="Szukaj w treści" aria-label="Szukaj w treści" value={query} onChange={(e) => setQuery(e.target.value)} />
        <select className={`${field} sm:w-48`} aria-label="Kategoria" value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="">Wszystkie kategorie</option>
          {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
        </select>
        <button type="button" className="rounded bg-navy px-3 py-2 text-sm" onClick={() => setDraft({ id: `n-${Date.now()}`, category: CATEGORIES[0], title: '', body: '' })}>Dodaj notatkę</button>
      </div>
      {draft && (
        <form onSubmit={save} className="space-y-2 rounded border border-warning p-3">
          <input className={field} required placeholder="Tytuł" aria-label="Tytuł" value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} />
          <select className={field} aria-label="Kategoria notatki" value={draft.category} onChange={(e) => setDraft({ ...draft, category: e.target.value })}>
            {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </select>
          <textarea className={field} rows={6} placeholder="Treść" aria-label="Treść" value={draft.body} onChange={(e) => setDraft({ ...draft, body: e.target.value })} />
          <div className="flex gap-2">
            <button type="submit" className="rounded bg-navy px-3 py-2 text-sm">Zapisz</button>
            <button type="button" className="rounded border border-navy px-3 py-2 text-sm" onClick={() => setDraft(null)}>Anuluj</button>
          </div>
        </form>
      )}
      {visible.map((a) => (
        <details key={a.id} className="rounded border border-navy bg-panel p-3">
          <summary className="cursor-pointer font-semibold">
            {a.title} <span className="text-xs font-normal text-slate-400">· {a.category}</span>
          </summary>
          <p className="mt-2 text-sm whitespace-pre-wrap">{a.body}</p>
          {a.id.startsWith('n-') && (
            <div className="mt-2 flex gap-3 text-sm">
              <button type="button" className="underline" onClick={() => setDraft(a)}>Edytuj</button>
              <button type="button" className="text-hostile underline" onClick={() => window.confirm(`Usunąć "${a.title}"?`) && setNotes((all) => all.filter((n) => n.id !== a.id))}>Usuń</button>
            </div>
          )}
        </details>
      ))}
      {!visible.length && <p className="text-sm text-slate-400">Brak wyników.</p>}
    </div>
  )
}
