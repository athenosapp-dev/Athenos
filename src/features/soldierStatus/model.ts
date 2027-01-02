export const ZONES = {
  head: 'Głowa', face: 'Twarz', neck: 'Szyja', chest: 'Klatka piersiowa', stomach: 'Brzuch', pelvis: 'Miednica / pachwina',
  upperBack: 'Plecy górne', lowerBack: 'Plecy dolne / lędźwie', buttocks: 'Pośladki',
  leftShoulder: 'Lewy bark', rightShoulder: 'Prawy bark', leftArm: 'Lewe ramię', rightArm: 'Prawe ramię', leftElbow: 'Lewy łokieć', rightElbow: 'Prawy łokieć',
  leftForearm: 'Lewe przedramię', rightForearm: 'Prawe przedramię', leftHand: 'Lewa dłoń', rightHand: 'Prawa dłoń',
  leftLeg: 'Lewe udo', rightLeg: 'Prawe udo', leftKnee: 'Lewe kolano', rightKnee: 'Prawe kolano', leftShin: 'Lewe podudzie', rightShin: 'Prawe podudzie', leftFoot: 'Lewa stopa', rightFoot: 'Prawa stopa',
} as const
export const INJURIES = {
  ok: { label: 'Zdrowy', color: '#22C55E', severity: 0 },
  minor: { label: 'Lekka rana', color: '#EAB308', severity: 1 },
  fracture: { label: 'Złamanie', color: '#F97316', severity: 2 },
  massive: { label: 'Masywne krwawienie / staza', color: '#EF4444', severity: 3 },
} as const
export const BLOOD = ['nieznana', '0+', '0-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-']
export const SEX = { m: 'Mężczyzna', f: 'Kobieta' } as const
export const SLOTS = { head: 'Głowa / hełm', vest: 'Kamizelka / płyty', primary: 'Broń główna', secondary: 'Broń boczna', backpack: 'Plecak', ifak: 'Apteczka IFAK', comms: 'Łączność / NVG' } as const
export const SLOT_STATUS = { ok: 'Sprawny', damaged: 'Uszkodzony', missing: 'Brakuje' } as const
export const COUNTERS = { magazines: 'Magazynki', water: 'Woda (l)', batteries: 'Baterie' } as const
export const IFAK = { tourniquet: 'Staza CAT', dressing: 'Opatrunek', gauze: 'Gaza hemostatyczna', needle: 'Igła dekompresyjna' } as const

export type Zone = keyof typeof ZONES
export type Injury = keyof typeof INJURIES
export type Sex = keyof typeof SEX

export interface Soldier {
  id: string
  name: string
  sex?: Sex
  unitId: string
  blood: string
  allergies: string
  notes: string
  injuries: Partial<Record<Zone, Injury>>
  tourniquetAt: string
  alertAt: string
  alertMgrs: string
  slots: Record<string, { item: string; weight: number; status: keyof typeof SLOT_STATUS }>
  counters: Record<string, { current: number; max: number }>
  ifak: string[]
}

export const newSoldier = (number: number, sex: Sex = 'm'): Soldier => ({
  id: `${Date.now()}`, name: `Żołnierz ${number}`, sex, unitId: '', blood: 'nieznana', allergies: '', notes: '', injuries: {},
  tourniquetAt: '', alertAt: '', alertMgrs: '',
  slots: Object.fromEntries(Object.keys(SLOTS).map((k) => [k, { item: '', weight: 0, status: 'ok' as const }])),
  counters: { magazines: { current: 7, max: 7 }, water: { current: 3, max: 3 }, batteries: { current: 4, max: 4 } },
  ifak: Object.keys(IFAK),
})

export const severity = (s: Soldier) =>
  Math.max(s.tourniquetAt ? 3 : 0, 0, ...Object.values(s.injuries).map((i) => INJURIES[i!].severity))

export function shortages(s: Soldier) {
  const lines = [
    ...Object.entries(SLOTS)
      .filter(([k]) => s.slots[k]?.status !== 'ok')
      .map(([k, label]) => `${label}: ${SLOT_STATUS[s.slots[k]?.status ?? 'missing'].toLowerCase()} ${s.slots[k]?.item ?? ''}`.trim()),
    ...Object.entries(COUNTERS)
      .filter(([k]) => s.counters[k] && s.counters[k].current < s.counters[k].max)
      .map(([k, label]) => `${label}: brakuje ${s.counters[k].max - s.counters[k].current}`),
    ...Object.entries(IFAK).filter(([k]) => !s.ifak.includes(k)).map(([, label]) => `IFAK: ${label}`),
  ]
  return lines.length ? `RESUPPLY – ${s.name}\n${lines.join('\n')}` : ''
}

export const isSoldiers = (value: unknown): value is Soldier[] =>
  Array.isArray(value) &&
  value.every(
    (s) =>
      s && typeof s.id === 'string' && typeof s.name === 'string' && s.injuries &&
      Object.values(s.injuries).every((i) => (i as string) in INJURIES) && s.slots && s.counters && Array.isArray(s.ifak),
  )
