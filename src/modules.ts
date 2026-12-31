import { BookOpen, ClipboardList, FileText, Map, type LucideIcon } from 'lucide-react'

export type Module = { id: string; label: string; icon: LucideIcon; phase: string; scope: string }

export const modules: Module[] = [
  { id: 'mapa', label: 'Mapa', icon: Map, phase: 'Faza 2', scope: 'Mapa taktyczna z warstwami, współrzędnymi i jednostkami.' },
  { id: 'operacje', label: 'Operacje', icon: ClipboardList, phase: 'Faza 4', scope: 'Rozkaz OPORD, oś czasu i checklisty zadań.' },
  { id: 'raporty', label: 'Raporty', icon: FileText, phase: 'Faza 5', scope: 'Raporty SITREP i SALUTE z eksportem.' },
  { id: 'wiedza', label: 'Wiedza', icon: BookOpen, phase: 'Faza 6', scope: 'Karty szybkiego dostępu i samouczki.' },
]
