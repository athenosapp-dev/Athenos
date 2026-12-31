import { MEDEVAC_LINES } from '../reports/model'

export const KINDS = { medevac: 'MEDEVAC 9-LINE', qrf: 'QRF', resupply: 'Zaopatrzenie' } as const
export const STATUSES = { new: 'Nowe', sent: 'Nadane', acknowledged: 'Potwierdzone', done: 'Zrealizowane', cancelled: 'Anulowane' } as const

export const FIELDS: Record<keyof typeof KINDS, Record<string, string>> = {
  medevac: MEDEVAC_LINES,
  qrf: { callsign: 'Kryptonim i częstotliwość', threat: 'Rodzaj zagrożenia', details: 'Sytuacja i potrzeby' },
  resupply: {
    callsign: 'Kryptonim i częstotliwość', ammunition: 'Amunicja', water: 'Woda (l)', rations: 'Racje',
    batteries: 'Baterie do dronów', medical: 'Pakiety medyczne', details: 'Uwagi do strefy zrzutu (DZ/LZ)',
  },
}

const REQUIRED = { medevac: ['l2', 'l3', 'l4', 'l5'], qrf: ['callsign', 'threat'], resupply: ['callsign'] }

export interface SupportRequest {
  id: string
  kind: keyof typeof KINDS
  status: keyof typeof STATUSES
  lat: number
  lng: number
  mgrs: string
  fields: Record<string, string>
  createdAt: string
}

export function missing(kind: keyof typeof KINDS, fields: Record<string, string>, hasLocation: boolean) {
  const result = REQUIRED[kind].filter((key) => !fields[key]?.trim()).map((key) => FIELDS[kind][key])
  if (!hasLocation) result.unshift('lokalizacja')
  if (kind === 'resupply' && !['ammunition', 'water', 'rations', 'batteries', 'medical'].some((k) => fields[k]?.trim())) result.push('co najmniej jedna pozycja')
  return result
}

export function toRadio(r: Pick<SupportRequest, 'kind' | 'mgrs' | 'fields' | 'createdAt'>) {
  const lines = Object.entries(FIELDS[r.kind])
    .filter(([key]) => r.kind === 'medevac' || r.fields[key]?.trim())
    .map(([key, label]) => (r.kind === 'medevac' ? `${key.slice(1)}. ${r.fields[key] || '-'}` : `${label}: ${r.fields[key]}`))
  const where = r.kind === 'medevac' ? `1. ${r.mgrs || '-'}` : `Lokalizacja: ${r.mgrs || '-'}`
  return [`${KINDS[r.kind]} | ${r.createdAt.slice(0, 16).replace('T', ' ')}Z`, where, ...lines].join('\n')
}

export const isRequests = (value: unknown): value is SupportRequest[] =>
  Array.isArray(value) &&
  value.every(
    (r) =>
      r && typeof r.id === 'string' && r.kind in KINDS && r.status in STATUSES &&
      Number.isFinite(r.lat) && Number.isFinite(r.lng) && r.fields && typeof r.createdAt === 'string',
  )
