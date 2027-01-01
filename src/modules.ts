import { BookOpen, ClipboardList, CloudSun, Database, HeartPulse, LifeBuoy, Map, Package, Radio, RadioTower, Shovel, Settings, type LucideIcon } from 'lucide-react'

export type ModuleId = 'map' | 'operations' | 'reports' | 'support' | 'engineering' | 'knowledge' | 'data' | 'soldiers' | 'logistics' | 'weather' | 'comms' | 'settings'

export interface AppModule {
  id: ModuleId
  label: string
  icon: LucideIcon
  description: string
  planned: string[]
}

export const MODULES: AppModule[] = [
  {
    id: 'map',
    label: 'Mapa',
    icon: Map,
    description: 'Mapa taktyczna (COP)',
    planned: ['Warstwy mapy', 'Współrzędne Lat/Lon i MGRS', 'Znaczniki jednostek'],
  },
  {
    id: 'operations',
    label: 'Operacje',
    icon: ClipboardList,
    description: 'Planowanie operacji',
    planned: ['Rozkaz OPORD (5 punktów)', 'Fazy i oś czasu', 'Checklisty zadań'],
  },
  {
    id: 'reports',
    label: 'Raporty',
    icon: Radio,
    description: 'Raportowanie SITREP / SALUTE',
    planned: ['Formularz SALUTE', 'Priorytety i wiarygodność źródła', 'Eksport TXT/JSON'],
  },
  {
    id: 'support',
    label: 'Wsparcie',
    icon: LifeBuoy,
    description: 'Wezwania wsparcia',
    planned: [],
  },
  {
    id: 'engineering',
    label: 'Okopy',
    icon: Shovel,
    description: 'Inżynieria polowa',
    planned: [],
  },
  {
    id: 'soldiers',
    label: 'Żołnierze',
    icon: HeartPulse,
    description: 'Stan medyczny i ekwipunek',
    planned: [],
  },
  {
    id: 'logistics',
    label: 'Logistyka',
    icon: Package,
    description: 'Logistyka i gotowość',
    planned: [],
  },
  {
    id: 'weather',
    label: 'Pogoda',
    icon: CloudSun,
    description: 'Pogoda i astronomia',
    planned: [],
  },
  {
    id: 'comms',
    label: 'Łączność',
    icon: RadioTower,
    description: 'Sieci radiowe i zakłócenia',
    planned: [],
  },
  {
    id: 'knowledge',
    label: 'Wiedza',
    icon: BookOpen,
    description: 'Wiedza i samouczki',
    planned: ['Alfabet NATO', 'MEDEVAC 9-LINE', 'Poradniki'],
  },
  {
    id: 'data',
    label: 'Dane',
    icon: Database,
    description: 'Eksport i backup',
    planned: [],
  },
  {
    id: 'settings',
    label: 'Ustawienia',
    icon: Settings,
    description: 'Ustawienia aplikacji',
    planned: [],
  },
]

// Najniższy poziom roli w demo, który widzi moduł
export const MIN_LEVEL: Record<ModuleId, number> = {
  map: 1, support: 1, soldiers: 1, weather: 1, comms: 1, knowledge: 1, settings: 1,
  reports: 2, engineering: 2, operations: 3, logistics: 3, data: 4,
}
