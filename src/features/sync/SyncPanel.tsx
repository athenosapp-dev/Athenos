import { useState, type ChangeEvent } from 'react'
import { download } from '../operations/export'
import { applyEntries, buildDelta, classify, COLLECTIONS, parseDelta, remember, type DeltaPackage, type Manifest, type Store, type SyncTransport } from './sync'

const MANIFEST = 'athenos_sync_v1'
const button = 'rounded border border-navy px-3 py-2 text-sm'

function read(key: string, fallback: string): any {
  try {
    return JSON.parse(localStorage.getItem(key) ?? fallback)
  } catch {
    return JSON.parse(fallback)
  }
}

const readStore = (): Store => Object.fromEntries(COLLECTIONS.map((k) => [k, read(k, '[]')]))

const fileTransport: SyncTransport = {
  send: async (pkg) => download(`athenos-${pkg.author}-${pkg.createdAt.slice(0, 16)}.delta.json`, JSON.stringify(pkg), 'application/json'),
}

type Pending = ReturnType<typeof classify> & { pkg: DeltaPackage }

export default function SyncPanel() {
  const [author, setAuthor] = useState('')
  const [everything, setEverything] = useState(false)
  const [pending, setPending] = useState<Pending | null>(null)
  const [accepted, setAccepted] = useState<number[]>([])
  const [message, setMessage] = useState('')

  const exportDelta = async () => {
    const manifest: Manifest = read(MANIFEST, '{}')
    const pkg = buildDelta(readStore(), manifest, author.trim() || 'operator', everything)
    if (!pkg.entries.length) return setMessage('Brak zmian do wysłania')
    await fileTransport.send(pkg)
    localStorage.setItem(MANIFEST, JSON.stringify(remember(manifest, pkg.entries)))
    setMessage(`Wyeksportowano obiektów: ${pkg.entries.length}`)
  }

  const load = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    try {
      const pkg = parseDelta(await file.text())
      setPending({ pkg, ...classify(readStore(), read(MANIFEST, '{}'), pkg.entries) })
      setAccepted([])
      setMessage('')
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Nie udało się odczytać pliku')
    }
  }

  const merge = () => {
    if (!pending) return
    // Liczymy od nowa, bo dane mogły się zmienić od wczytania pliku
    const store = readStore()
    const manifest: Manifest = read(MANIFEST, '{}')
    const fresh = classify(store, manifest, pending.pkg.entries)
    const chosen = [...fresh.apply, ...accepted.map((i) => pending.conflicts[i].entry)]
    const next = applyEntries(store, chosen)
    try {
      new Set(chosen.map((e) => e.collection)).forEach((k) => localStorage.setItem(k, JSON.stringify(next[k])))
      localStorage.setItem(MANIFEST, JSON.stringify(remember(manifest, pending.pkg.entries)))
      setMessage(`Scalono obiektów: ${chosen.length}`)
      setPending(null)
    } catch {
      setMessage('Brak miejsca w pamięci, scalanie niepełne. Przywróć backup.')
    }
  }

  return (
    <section className="mx-auto max-w-3xl space-y-2 p-4">
      <h2 className="font-semibold">Synchronizacja zespołu (pliki)</h2>
      <label className="block text-sm">
        Twój kryptonim
        <input className="mt-1 w-full rounded border border-navy bg-base p-2" value={author} onChange={(e) => setAuthor(e.target.value)} />
      </label>
      <label className="flex gap-2 text-sm">
        <input type="checkbox" checked={everything} onChange={(e) => setEverything(e.target.checked)} /> Wyślij wszystko, nie tylko zmiany
      </label>
      <button type="button" className={button} onClick={() => void exportDelta()}>Eksportuj paczkę zmian</button>
      <label className="block text-sm">
        Połącz paczkę zmian
        <input type="file" accept=".json" className="mt-1 block" onChange={(e) => void load(e)} />
      </label>
      {pending && (
        <div className="space-y-2 rounded border border-warning p-3 text-sm">
          <p>Od: {pending.pkg.author}. Nowe i zaktualizowane: {pending.apply.length}. Konflikty: {pending.conflicts.length}.</p>
          {pending.conflicts.map(({ entry, local }, i) => (
            <label key={i} className="block rounded border border-navy p-2">
              <input type="checkbox" className="mr-2" checked={accepted.includes(i)} onChange={(e) => setAccepted((all) => (e.target.checked ? [...all, i] : all.filter((x) => x !== i)))} />
              Weź wersję z paczki: {String(entry.item.name ?? entry.item.codename ?? entry.item.title ?? entry.item.id)}
              {!local && ' (usunięte u Ciebie)'}
              <details>
                <summary>Porównaj</summary>
                <pre className="overflow-x-auto text-xs">Twoja: {JSON.stringify(local, null, 1)}</pre>
                <pre className="overflow-x-auto text-xs">Z paczki: {JSON.stringify(entry.item, null, 1)}</pre>
              </details>
            </label>
          ))}
          <div className="flex gap-2">
            <button type="button" className={button} onClick={merge}>Scal</button>
            <button type="button" className={button} onClick={() => setPending(null)}>Anuluj</button>
          </div>
        </div>
      )}
      <p role="status" className="text-sm text-warning">{message}</p>
      <p className="text-xs text-slate-400">Usunięcia nie są przesyłane. Paczki nie są szyfrowane ani podpisane: przyjmuj tylko od znanych osób.</p>
    </section>
  )
}
