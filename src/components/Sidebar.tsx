import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import type { AppModule, ModuleId } from '../modules'

export type NavPosition = 'side' | 'top' | 'bottom'

export default function Sidebar({ modules, active, side, position }: { modules: AppModule[]; active: ModuleId; side: 'left' | 'right'; position: NavPosition }) {
  const list = useRef<HTMLDivElement>(null)
  const [hidden, setHidden] = useState(false)
  const [more, setMore] = useState({ back: false, next: false })
  const row = position !== 'side'

  const check = () => {
    const el = list.current
    if (!el) return
    const [at, view, all] = row ? [el.scrollLeft, el.clientWidth, el.scrollWidth] : [el.scrollTop, el.clientHeight, el.scrollHeight]
    setMore({ back: at > 0, next: at + view < all - 1 })
  }

  useEffect(() => {
    check()
    window.addEventListener('resize', check)
    return () => window.removeEventListener('resize', check)
  }, [hidden, modules.length, position])

  const border = row ? (position === 'top' ? 'border-b' : 'border-t') : side === 'right' ? 'order-last border-l' : 'border-r'
  const Back = row ? ChevronLeft : ChevronUp
  const Next = row ? ChevronRight : ChevronDown
  const Hide = position === 'top' ? ChevronUp : position === 'bottom' ? ChevronDown : side === 'right' ? ChevronRight : ChevronLeft
  const Show = position === 'top' ? ChevronDown : position === 'bottom' ? ChevronUp : side === 'right' ? ChevronLeft : ChevronRight

  if (hidden)
    return (
      <button type="button" aria-label="Pokaż pasek" onClick={() => setHidden(false)} className={`shrink-0 border-navy bg-panel ${row ? 'h-8' : 'w-8'} ${border}`}>
        <Show size={20} className="mx-auto" />
      </button>
    )

  const arrow = (direction: -1 | 1) => (
    <button type="button" aria-label={direction < 0 ? 'Przewiń wstecz' : 'Przewiń dalej'} onClick={() => list.current?.scrollBy({ [row ? 'left' : 'top']: 200 * direction, behavior: 'smooth' })} className="shrink-0 p-1 text-warning">
      {direction < 0 ? <Back size={20} className="mx-auto" /> : <Next size={20} className="mx-auto" />}
    </button>
  )

  return (
    <nav aria-label="Moduły" className={`flex shrink-0 border-navy bg-panel ${row ? 'w-full flex-row' : 'w-24 flex-col md:w-52'} ${border}`}>
      <button type="button" aria-label="Schowaj pasek" onClick={() => setHidden(true)} className="shrink-0 p-1">
        <Hide size={20} className="mx-auto" />
      </button>
      {more.back && arrow(-1)}
      <div ref={list} onScroll={check} className={`flex min-h-0 min-w-0 flex-1 gap-1 p-1 ${row ? 'flex-row overflow-x-auto' : 'flex-col overflow-y-auto'}`}>
        {modules.map(({ id, label, icon: Icon }) => (
          <a
            key={id}
            href={`#${id}`}
            aria-current={id === active ? 'page' : undefined}
            className={`flex flex-col items-center gap-1 rounded p-2 text-center text-xs break-words ${row ? 'w-24 shrink-0' : 'md:flex-row md:gap-3 md:text-left md:text-sm'} ${
              id === active ? 'bg-navy text-white' : 'text-slate-400 hover:bg-navy/40'
            }`}
          >
            <Icon size={20} aria-hidden className="shrink-0" />
            <span className="max-w-full min-w-0 hyphens-auto">{label}</span>
          </a>
        ))}
      </div>
      {more.next && arrow(1)}
    </nav>
  )
}
