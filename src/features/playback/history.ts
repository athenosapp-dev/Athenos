import { useEffect } from 'react'
import type { UnitMarker } from '../../types'

export interface Snapshot {
  t: number
  units: Pick<UnitMarker, 'id' | 'name' | 'affiliation' | 'type' | 'heading' | 'lat' | 'lng'>[]
}

const KEY = 'athenos_history_log_v1'
const LIMIT = 500

export function readHistory(): Snapshot[] {
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]')
    return Array.isArray(stored) ? stored.filter((s) => Number.isFinite(s?.t) && Array.isArray(s.units)) : []
  } catch {
    return []
  }
}

export function useHistoryRecorder(units: UnitMarker[]) {
  useEffect(() => {
    const now = units.map(({ id, name, affiliation, type, heading, lat, lng }) => ({ id, name, affiliation, type, heading, lat, lng }))
    const history = readHistory()
    const last = history[history.length - 1]
    // Zapisujemy tylko faktyczne zmiany położenia lub opisu
    if (JSON.stringify(last?.units ?? []) === JSON.stringify(now)) return
    try {
      localStorage.setItem(KEY, JSON.stringify([...history, { t: Date.now(), units: now }].slice(-LIMIT)))
    } catch (error) {
      console.error('Brak miejsca na historię', error)
    }
  }, [units])
}
