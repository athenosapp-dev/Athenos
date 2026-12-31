export const OP_STATUS = { draft: 'Szkic', active: 'Aktywna', completed: 'Zakończona', archived: 'Archiwum' } as const
export const TASK_STATUS = { pending: 'Oczekuje', in_progress: 'W toku', done: 'Wykonane', delayed: 'Opóźnione' } as const
export const PHASE_STATUS = { planned: 'Planowana', active: 'Aktywna', done: 'Zakończona' } as const
export const PRIORITY = { low: 'Niski', medium: 'Średni', high: 'Wysoki' } as const

export const SECTIONS = [
  { id: 'situation', title: '1. Sytuacja', fields: { enemy: 'Przeciwnik', friendly: 'Siły własne', terrain: 'Teren i pogoda' } },
  { id: 'mission', title: '2. Zadanie', fields: { mission: 'Kto, co, kiedy, gdzie, dlaczego' } },
  { id: 'execution', title: '3. Realizacja', fields: { intent: 'Zamiar dowódcy', subunits: 'Zadania dla pododdziałów', coordination: 'Instrukcje koordynacyjne' } },
  { id: 'sustainment', title: '4. Zabezpieczenie', fields: { logistics: 'Logistyka', ammunition: 'Amunicja', medevac: 'Ewakuacja medyczna' } },
  { id: 'commandAndSignal', title: '5. Dowodzenie i łączność', fields: { command: 'Dowodzenie', signal: 'Częstotliwości i łączność zapasowa', passwords: 'Hasła' } },
] as const

export interface Phase {
  id: string
  name: string
  offsetMinutes: number
  description: string
  status: keyof typeof PHASE_STATUS
}

export interface Task {
  id: string
  title: string
  assignedUnit: string
  priority: keyof typeof PRIORITY
  status: keyof typeof TASK_STATUS
  dueOffsetMinutes: number
}

export interface OperationPlan {
  id: string
  codename: string
  status: keyof typeof OP_STATUS
  classificationLabel: string
  hHour: string
  createdAt: string
  updatedAt: string
  opord: Record<string, string>
  phases: Phase[]
  tasks: Task[]
  linkedUnitIds: string[]
}

export const newId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`

export const formatOffset = (min: number) => (min === 0 ? 'H' : `H${min > 0 ? '+' : ''}${min}`)

export function createOperation(codename = 'NOWA OPERACJA'): OperationPlan {
  const now = new Date().toISOString()
  return {
    id: newId(), codename, status: 'draft', classificationLabel: 'SZKOLENIOWE', hHour: now,
    createdAt: now, updatedAt: now, opord: {}, phases: [], tasks: [], linkedUnitIds: [],
  }
}

export function sampleOperation(): OperationPlan {
  return {
    ...createOperation('OPERACJA SOWA'),
    opord: {
      'situation.terrain': 'Teren leśny, pochmurno, widzialność 5 km (dane fikcyjne).',
      'mission.mission': 'Zespół szkoleniowy przeprowadza o godzinie H marsz na orientację do punktu ALFA w celu sprawdzenia łączności.',
      'execution.intent': 'Bezpiecznie przećwiczyć nawigację i meldowanie.',
      'sustainment.medevac': 'Punkt medyczny na starcie.',
    },
    phases: [
      { id: newId(), name: 'Odprawa', offsetMinutes: -60, description: 'Sprawdzenie sprzętu', status: 'planned' },
      { id: newId(), name: 'Wymarsz', offsetMinutes: 0, description: '', status: 'planned' },
      { id: newId(), name: 'Podsumowanie', offsetMinutes: 90, description: '', status: 'planned' },
    ],
    tasks: [
      { id: newId(), title: 'Sprawdzić radiostacje', assignedUnit: 'Drużyna 1', priority: 'high', status: 'pending', dueOffsetMinutes: -30 },
    ],
  }
}

export const isOperations = (value: unknown): value is OperationPlan[] =>
  Array.isArray(value) &&
  value.every(
    (o) =>
      o && typeof o.id === 'string' && typeof o.codename === 'string' && o.status in OP_STATUS &&
      !Number.isNaN(Date.parse(o.hHour)) && o.opord && Array.isArray(o.phases) &&
      Array.isArray(o.tasks) && Array.isArray(o.linkedUnitIds),
  )
