import { Circle, MoveUpRight, Pentagon, Ruler, Spline } from 'lucide-react'
import { CATEGORIES, RADII, type Category, type DrawingKind } from '../drawings'
import type { UnitMarker } from '../types'

export type Tool = DrawingKind | 'measure' | null

export interface ToolOptions {
  category: Category
  radius: number
  unitId: string
}

interface Props {
  tool: Tool
  options: ToolOptions
  units: UnitMarker[]
  pointCount: number
  onTool: (tool: Tool) => void
  onOptions: (options: ToolOptions) => void
  onUndo: () => void
  onFinish: () => void
}

const TOOLS = [
  { id: 'polygon', label: 'Poligon', icon: Pentagon },
  { id: 'line', label: 'Linia', icon: Spline },
  { id: 'arrow', label: 'Strzałka', icon: MoveUpRight },
  { id: 'ring', label: 'Okrąg zasięgu', icon: Circle },
  { id: 'measure', label: 'Pomiar', icon: Ruler },
] as const

const box = 'rounded border border-navy bg-panel px-2 py-1 text-sm'

export default function MapToolbar({ tool, options, units, pointCount, onTool, onOptions, onUndo, onFinish }: Props) {
  const categories = Object.entries(CATEGORIES).filter(([, c]) => c.kind === tool && tool !== 'ring')

  return (
    <div className="absolute top-16 left-14 right-14 z-[1000] flex flex-wrap items-center gap-2">
      {TOOLS.map(({ id, label, icon: Icon }) => (
        <button key={id} type="button" title={label} aria-label={label} aria-pressed={tool === id} onClick={() => onTool(tool === id ? null : id)} className={`rounded border border-navy p-2 ${tool === id ? 'bg-warning text-black' : 'bg-panel'}`}>
          <Icon size={18} />
        </button>
      ))}
      {categories.length > 1 && (
        <select className={box} aria-label="Kategoria" value={options.category} onChange={(e) => onOptions({ ...options, category: e.target.value as Category })}>
          {categories.map(([id, c]) => (
            <option key={id} value={id}>{c.label}</option>
          ))}
        </select>
      )}
      {tool === 'ring' && (
        <>
          <select className={box} aria-label="Promień" value={options.radius} onChange={(e) => onOptions({ ...options, radius: Number(e.target.value) })}>
            {RADII.map((r) => (
              <option key={r} value={r}>{r < 1000 ? `${r} m` : `${r / 1000} km`}</option>
            ))}
          </select>
          <select className={box} aria-label="Środek okręgu" value="" onChange={(e) => onOptions({ ...options, unitId: e.target.value })}>
            <option value="">Kliknij mapę lub wybierz jednostkę</option>
            {units.map((u) => (
              <option key={u.id} value={u.id}>{u.name}</option>
            ))}
          </select>
        </>
      )}
      {tool && tool !== 'ring' && pointCount > 0 && (
        <button type="button" onClick={onUndo} className={box}>Cofnij punkt</button>
      )}
      {(tool === 'polygon' || tool === 'line' || tool === 'arrow') && pointCount >= (tool === 'polygon' ? 3 : 2) && (
        <button type="button" onClick={onFinish} className="rounded bg-navy px-3 py-1 text-sm">Zakończ</button>
      )}
    </div>
  )
}
