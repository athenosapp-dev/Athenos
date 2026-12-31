import { toMgrs } from '../../map/coords'

export const TYPES = { SALUTE: 'SALUTE', SITREP: 'SITREP', INCIDENT: 'Incydent', MEDEVAC_9LINE: 'MEDEVAC 9-LINE' } as const
export const PRIORITIES = { low: 'Niski', medium: 'Średni', high: 'Wysoki', critical: 'Krytyczny' } as const
export const STATUSES = { new: 'Nowy', verified: 'Zweryfikowany', actioned: 'Podjęty', archived: 'Archiwum' } as const
export const RELIABILITY = { A: 'całkowicie wiarygodne', B: 'zwykle wiarygodne', C: 'dość wiarygodne', D: 'zwykle niewiarygodne', E: 'niewiarygodne', F: 'nie można ocenić' } as const
export const CREDIBILITY = { '1': 'potwierdzona', '2': 'prawdopodobnie prawdziwa', '3': 'możliwe, że prawdziwa', '4': 'wątpliwa', '5': 'nieprawdopodobna', '6': 'nie można ocenić' } as const

export const MEDEVAC_LINES: Record<string, string> = {
  l2: '2. Częstotliwość i kryptonim',
  l3: '3. Liczba rannych wg pilności',
  l4: '4. Sprzęt specjalny',
  l5: '5. Liczba rannych: leżący / chodzący',
  l6: '6. Zabezpieczenie rejonu podjęcia',
  l7: '7. Sposób oznaczenia miejsca',
  l8: '8. Narodowość i status rannych',
  l9: '9. Skażenia (CBRN) / opis terenu',
}

export interface IntelReport {
  id: string
  reportType: keyof typeof TYPES
  title: string
  priority: keyof typeof PRIORITIES
  status: keyof typeof STATUSES
  size: string
  activity: string
  locationLat: number | null
  locationLng: number | null
  locationMgrs: string
  unit: string
  time: string
  equipment: string
  sourceReliability: keyof typeof RELIABILITY
  infoCredibility: keyof typeof CREDIBILITY
  medevac: Record<string, string>
  notes: string
  attachments: { name: string; data: string }[]
}

export const emptyReport = (): IntelReport => ({
  id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
  reportType: 'SALUTE', title: '', priority: 'medium', status: 'new', size: '', activity: '',
  locationLat: null, locationLng: null, locationMgrs: '', unit: '', time: new Date().toISOString(), equipment: '',
  sourceReliability: 'F', infoCredibility: '6', medevac: {}, notes: '', attachments: [],
})

export const withLocation = (lat: number | null, lng: number | null) => ({
  locationLat: lat,
  locationLng: lng,
  locationMgrs: lat !== null && lng !== null && Math.abs(lat) <= 90 && Math.abs(lng) <= 180 ? toMgrs(lat, lng) : '',
})

export function validate(r: IntelReport): string[] {
  const errors: string[] = []
  const need = (ok: unknown, label: string) => !ok && errors.push(label)
  const hasLocation = r.locationMgrs !== ''
  need(r.title.trim(), 'tytuł')
  if ((r.locationLat !== null || r.locationLng !== null) && !hasLocation) errors.push('poprawne współrzędne (Lat i Lon)')
  if (r.reportType === 'SALUTE') {
    need(r.size.trim(), 'wielkość')
    need(r.activity.trim(), 'aktywność')
    need(hasLocation, 'lokalizacja')
  } else if (r.reportType === 'MEDEVAC_9LINE') {
    need(hasLocation, 'linia 1: lokalizacja')
    ;['l2', 'l3', 'l4', 'l5'].forEach((key) => need(r.medevac[key]?.trim(), `linia ${key.slice(1)}`))
  } else need(r.notes.trim(), 'opis')
  return errors
}

export function toRadio(r: IntelReport) {
  const time = `${r.time.slice(0, 16).replace('T', ' ')}Z`
  const where = r.locationMgrs || 'brak'
  const head = `${TYPES[r.reportType]} | ${PRIORITIES[r.priority].toUpperCase()} | ${time} | ${r.title}`
  const body =
    r.reportType === 'MEDEVAC_9LINE'
      ? [`1. ${where}`, ...Object.keys(MEDEVAC_LINES).map((k) => `${k.slice(1)}. ${r.medevac[k] || '-'}`)]
      : r.reportType === 'SALUTE'
        ? [`S: ${r.size}`, `A: ${r.activity}`, `L: ${where}`, `U: ${r.unit || '-'}`, `T: ${time}`, `E: ${r.equipment || '-'}`]
        : [`Lokalizacja: ${where}`]
  return [head, ...body, ...(r.notes ? [`Uwagi: ${r.notes}`] : []), `Ocena: ${r.sourceReliability}${r.infoCredibility}`].join('\n')
}

export const isReports = (value: unknown): value is IntelReport[] =>
  Array.isArray(value) &&
  value.every(
    (r) =>
      r && typeof r.id === 'string' && typeof r.title === 'string' && r.reportType in TYPES &&
      r.priority in PRIORITIES && r.status in STATUSES && typeof r.time === 'string' &&
      r.medevac && Array.isArray(r.attachments),
  )
