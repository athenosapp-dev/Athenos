import { Eye, EyeOff, Trash2 } from 'lucide-react'
import { CATEGORIES, type Category, type Drawing } from '../drawings'

interface Props {
  drawings: Drawing[]
  onChange: (drawing: Drawing) => void
  onDelete: (id: string) => void
}

const field = 'w-full min-w-0 rounded border border-navy bg-base p-1 text-sm'

export default function DrawingsPanel({ drawings, onChange, onDelete }: Props) {
  if (!drawings.length) return <p className="text-sm text-slate-400">Brak rysunków. Wybierz narzędzie na mapie.</p>

  return (
    <ul className="space-y-2">
      {drawings.map((d) => {
        const same = Object.entries(CATEGORIES).filter(([, c]) => c.kind === CATEGORIES[d.category].kind)
        return (
          <li key={d.id} className="space-y-1 rounded border border-navy p-2">
            <input className={field} aria-label="Nazwa" value={d.name} onChange={(e) => onChange({ ...d, name: e.target.value })} />
            <select className={field} aria-label="Kategoria" value={d.category} onChange={(e) => {
              const category = e.target.value as Category
              onChange({ ...d, category, color: CATEGORIES[category].color })
            }}>
              {same.map(([id, c]) => (
                <option key={id} value={id}>{c.label}</option>
              ))}
            </select>
            {(d.category === 'uav' || d.category === 'roz') && (
              <div className="flex gap-1">
                {(['minAlt', 'maxAlt'] as const).map((key) => (
                  <input key={key} className={field} type="number" min={0} aria-label={key === 'minAlt' ? 'Pułap min. (m AGL)' : 'Pułap maks. (m AGL)'} placeholder={key === 'minAlt' ? 'min m AGL' : 'maks. m AGL'} value={d[key] ?? ''} onChange={(e) => onChange({ ...d, [key]: e.target.value ? Math.max(0, Number(e.target.value)) : undefined })} />
                ))}
              </div>
            )}
            {d.category === 'uav' && (
              <input className={field} type="number" min={0} aria-label="Szerokość korytarza w metrach" placeholder="Szerokość korytarza (m)" value={d.width ?? ''} onChange={(e) => onChange({ ...d, width: e.target.value ? Math.max(0, Number(e.target.value)) : undefined })} />
            )}
            {d.category === 'corridor' && (
              <>
                <input className={field} type="number" min={0} aria-label="Szerokość przejścia w metrach" placeholder="Szerokość (m)" value={d.width ?? ''} onChange={(e) => onChange({ ...d, width: e.target.value ? Math.max(0, Number(e.target.value)) : undefined })} />
                <input className={field} aria-label="Oznaczenie w terenie" placeholder="Oznaczenie w terenie" value={d.marking ?? ''} onChange={(e) => onChange({ ...d, marking: e.target.value })} />
              </>
            )}
            <div className="flex items-center gap-2">
              <input type="color" aria-label="Kolor" value={d.color} onChange={(e) => onChange({ ...d, color: e.target.value })} />
              <button type="button" className="ml-auto p-1" aria-label={d.visible ? 'Ukryj' : 'Pokaż'} onClick={() => onChange({ ...d, visible: !d.visible })}>
                {d.visible ? <Eye size={16} /> : <EyeOff size={16} />}
              </button>
              <button type="button" className="p-1 text-hostile" aria-label="Usuń" onClick={() => onDelete(d.id)}>
                <Trash2 size={16} />
              </button>
            </div>
          </li>
        )
      })}
    </ul>
  )
}
