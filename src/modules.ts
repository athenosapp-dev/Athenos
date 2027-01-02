import { BookOpen, ClipboardList, CloudSun, Database, HeartPulse, LifeBuoy, Map, Package, Radio, RadioTower, Shovel, Settings, User, Users, type LucideIcon } from 'lucide-react'

export type ModuleId = 'profile' | 'unit' | 'map' | 'operations' | 'reports' | 'support' | 'engineering' | 'knowledge' | 'data' | 'soldiers' | 'logistics' | 'weather' | 'comms' | 'settings'

export interface AppModule {
  id: ModuleId
  label: string
  icon: LucideIcon
  description: string
  planned: string[]
}

const entry = (id: ModuleId, label: string, icon: LucideIcon, description: string, planned: string[] = []): AppModule => ({ id, label, icon, description, planned })

export const MODULES: AppModule[] = [
  entry('map', 'Mapa', Map, 'Mapa taktyczna (COP)', ['Warstwy mapy', 'Współrzędne Lat/Lon i MGRS', 'Znaczniki jednostek']),
  entry('profile', 'Mój profil', User, 'Moje dane'),
  entry('unit', 'Moja jednostka', Users, 'Skład i dane jednostki'),
  entry('operations', 'Operacje', ClipboardList, 'Planowanie operacji', ['Rozkaz OPORD (5 punktów)', 'Fazy i oś czasu', 'Checklisty zadań']),
  entry('reports', 'Raporty', Radio, 'Raportowanie SITREP / SALUTE', ['Formularz SALUTE', 'Priorytety i wiarygodność źródła', 'Eksport TXT/JSON']),
  entry('support', 'Wsparcie', LifeBuoy, 'Wezwania wsparcia'),
  entry('engineering', 'Okopy', Shovel, 'Inżynieria polowa'),
  entry('soldiers', 'Żołnierze', HeartPulse, 'Stan medyczny i ekwipunek'),
  entry('logistics', 'Logistyka', Package, 'Logistyka i gotowość'),
  entry('weather', 'Pogoda', CloudSun, 'Pogoda i astronomia'),
  entry('comms', 'Łączność', RadioTower, 'Sieci radiowe i zakłócenia'),
  entry('knowledge', 'Wiedza', BookOpen, 'Wiedza i samouczki', ['Alfabet NATO', 'MEDEVAC 9-LINE', 'Poradniki']),
  entry('data', 'Dane', Database, 'Eksport i backup'),
  entry('settings', 'Ustawienia', Settings, 'Ustawienia aplikacji'),
]

// Najniższy poziom roli w demo, który widzi moduł
export const MIN_LEVEL: Record<ModuleId, number> = {
  profile: 1, unit: 1, map: 1, support: 1, soldiers: 1, weather: 1, comms: 1, knowledge: 1, settings: 1,
  reports: 2, engineering: 2, operations: 3, logistics: 3, data: 4,
}
