import { useState, type ChangeEvent } from 'react'
import type { Drawing } from '../../drawings'
import type { UnitMarker } from '../../types'
import { decryptText, encryptText, isEncrypted } from '../../utils/crypto'
import { createBackup, fromGeoJSON, restoreBackup, toCoT, toGeoJSON, toKML } from '../../utils/exporters'
import { download } from '../operations/export'

const button = 'rounded border border-navy px-3 py-2 text-sm'

function read<T>(key: string): T[] {
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(key) ?? '[]')
    return Array.isArray(stored) ? stored : []
  } catch {
    return []
  }
}

const merge = <T extends { id: string }>(old: T[], next: T[]) => [...old.filter((o) => !next.some((n) => n.id === o.id)), ...next]

export default function DataView() {
  const [message, setMessage] = useState('')
  const [password, setPassword] = useState('')
  const units = () => read<UnitMarker>('athenos_units_v1')
  const drawings = () => read<Drawing>('athenos_drawings_v1')

  const pick = (handle: (text: string) => void | Promise<void>) => async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    try {
      await handle(await file.text())
    } catch (error) {
      setMessage(`Import nieudany: ${error instanceof Error ? error.message : 'nieznany błąd'}`)
    }
  }

  const importGeo = (text: string) => {
    const result = fromGeoJSON(text)
    localStorage.setItem('athenos_units_v1', JSON.stringify(merge(units(), result.units)))
    localStorage.setItem('athenos_drawings_v1', JSON.stringify(merge(drawings(), result.drawings)))
    setMessage(`Zaimportowano: ${result.units.length} jednostek, ${result.drawings.length} rysunków, pominięto ${result.skipped}`)
  }

  const exportBackup = async () => {
    if (password && password.length < 8) return setMessage('Hasło musi mieć co najmniej 8 znaków')
    if (!password && !window.confirm('Zapisać backup BEZ szyfrowania?')) return
    const backup = createBackup()
    download(password ? 'athenos-backup-szyfrowany.json' : 'athenos-backup.json', password ? await encryptText(backup, password) : backup, 'application/json')
    setMessage(password ? 'Zapisano zaszyfrowany backup' : 'Zapisano backup bez szyfrowania')
  }

  const restore = async (file: string) => {
    let text = file
    if (isEncrypted(file)) {
      if (!password) throw new Error('Wpisz hasło i wybierz plik ponownie')
      text = await decryptText(file, password)
    }
    if (!window.confirm('Import zastąpi wszystkie obecne dane. Kontynuować?')) return
    restoreBackup(text)
    location.reload()
  }

  return (
    <div className="mx-auto max-w-3xl space-y-4 p-4">
      <section className="space-y-2 rounded border border-navy p-3">
        <h2 className="font-semibold">Eksport sytuacji (jednostki i rysunki)</h2>
        <div className="flex flex-wrap gap-2">
          <button type="button" className={button} onClick={() => download('athenos.geojson', toGeoJSON(units(), drawings()), 'application/geo+json')}>GeoJSON</button>
          <button type="button" className={button} onClick={() => download('athenos.kml', toKML(units(), drawings()), 'application/vnd.google-earth.kml+xml')}>KML</button>
          <button type="button" className={button} onClick={() => download('athenos-cot.xml', toCoT(units()), 'application/xml')}>CoT (tylko jednostki)</button>
        </div>
        <label className="block text-sm">
          Import GeoJSON
          <input type="file" accept=".geojson,.json" className="mt-1 block" onChange={pick(importGeo)} />
        </label>
      </section>
      <section className="space-y-2 rounded border border-navy p-3">
        <h2 className="font-semibold">Pełny backup</h2>
        <label className="block text-sm">
          Hasło backupu (min. 8 znaków, nie da się go odzyskać)
          <input type="password" autoComplete="new-password" className="mt-1 w-full rounded border border-navy bg-base p-2" value={password} onChange={(e) => setPassword(e.target.value)} />
        </label>
        <button type="button" className={button} onClick={() => void exportBackup()}>Eksportuj całą bazę ATHENOS (.json)</button>
        <label className="block text-sm">
          Importuj backup
          <input type="file" accept=".json" className="mt-1 block" onChange={pick(restore)} />
        </label>
      </section>
      <p className="text-xs text-warning">Szyfrowany może być tylko backup. GeoJSON, KML, CoT i dane w przeglądarce nie są szyfrowane.</p>
      <p role="status" className="text-sm">{message}</p>
    </div>
  )
}
