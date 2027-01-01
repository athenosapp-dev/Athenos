import { isDrawings } from '../../drawings'
import { isOperations } from '../operations/model'
import { isReports } from '../reports/model'
import { isSoldiers } from '../soldierStatus/model'
import { isRequests } from '../support/model'
import { AFFILIATIONS, UNIT_TYPES } from '../../types'

type Item = { id: string } & Record<string, unknown>
export type Store = Record<string, Item[]>
export type Manifest = Record<string, string>

export interface DeltaEntry {
  collection: string
  item: Item
  // Wersja, którą nadawca uważał za wspólną przed swoją zmianą
  base: string | null
}

export interface DeltaPackage {
  app: 'ATHENOS'
  delta: 1
  author: string
  createdAt: string
  entries: DeltaEntry[]
}

// Pod WebRTC lub inny kanał wystarczy podmienić implementację
export interface SyncTransport {
  send(pkg: DeltaPackage): Promise<void>
}

// Tylko obiekt z poprawną strukturą może trafić do zapisu: błędny skasowałby całą kolekcję przy odczycie
const VALID: Record<string, (item: any) => boolean> = {
  athenos_units_v1: (u) => typeof u.name === 'string' && Number.isFinite(u.lat) && Number.isFinite(u.lng) && u.affiliation in AFFILIATIONS && u.type in UNIT_TYPES,
  athenos_drawings_v1: (d) => isDrawings([d]),
  athenos_operations_v1: (o) => isOperations([o]),
  athenos_reports_v1: (r) => isReports([r]),
  athenos_support_v1: (r) => isRequests([r]),
  athenos_soldiers_v1: (s) => isSoldiers([s]),
}

export const COLLECTIONS = Object.keys(VALID)

export function stable(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(stable).join(',')}]`
  if (value && typeof value === 'object') {
    const entries = Object.entries(value).filter(([, v]) => v !== undefined).sort(([a], [b]) => a.localeCompare(b))
    return `{${entries.map(([k, v]) => `${JSON.stringify(k)}:${stable(v)}`).join(',')}}`
  }
  return JSON.stringify(value) ?? 'null'
}

const key = (collection: string, id: string) => `${collection}/${id}`

export function buildDelta(store: Store, manifest: Manifest, author: string, everything = false): DeltaPackage {
  const entries = COLLECTIONS.flatMap((collection) =>
    (store[collection] ?? [])
      .filter((item) => everything || manifest[key(collection, item.id)] !== stable(item))
      .map((item) => ({ collection, item, base: manifest[key(collection, item.id)] ?? null })),
  )
  return { app: 'ATHENOS', delta: 1, author, createdAt: new Date().toISOString(), entries }
}

export function parseDelta(text: string): DeltaPackage {
  const pkg = JSON.parse(text)
  const ok =
    pkg?.app === 'ATHENOS' && pkg.delta === 1 && Array.isArray(pkg.entries) &&
    pkg.entries.every((e: DeltaEntry) => e && COLLECTIONS.includes(e.collection) && typeof e.item?.id === 'string' && VALID[e.collection](e.item))
  if (!ok) throw new Error('Nieprawidłowa paczka zmian')
  return pkg
}

export function classify(store: Store, manifest: Manifest, entries: DeltaEntry[]) {
  const apply: DeltaEntry[] = []
  const conflicts: { entry: DeltaEntry; local: Item | null }[] = []
  for (const entry of entries) {
    const local = store[entry.collection]?.find((x) => x.id === entry.item.id) ?? null
    if (local && stable(local) === stable(entry.item)) continue
    if (local) {
      if (stable(local) === entry.base) apply.push(entry)
      else conflicts.push({ entry, local })
    } else if (manifest[key(entry.collection, entry.item.id)]) {
      // Obiekt usunięty lokalnie: nie przywracamy go bez pytania
      conflicts.push({ entry, local })
    } else apply.push(entry)
  }
  return { apply, conflicts }
}

export function applyEntries(store: Store, entries: DeltaEntry[]): Store {
  const next = { ...store }
  for (const { collection, item } of entries) {
    const list = next[collection] ?? []
    next[collection] = list.some((x) => x.id === item.id) ? list.map((x) => (x.id === item.id ? item : x)) : [...list, item]
  }
  return next
}

export const remember = (manifest: Manifest, entries: DeltaEntry[]): Manifest => ({
  ...manifest,
  ...Object.fromEntries(entries.map((e) => [key(e.collection, e.item.id), stable(e.item)])),
})
