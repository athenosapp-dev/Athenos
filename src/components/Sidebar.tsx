import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import type { AppModule, ModuleId } from '../modules'

export default function Sidebar({ modules, active, side }: { modules: AppModule[]; active: ModuleId; side: 'left' | 'right' }) {
  const list = useRef<HTMLDivElement>(null)
  const [hidden, setHidden] = useState(false)
  const [more, setMore] = useState({ up: false, down: false })

  const check = () => {
    const el = list.current
    if (el) setMore({ up: el.scrollTop > 0, down: el.scrollTop + el.clientHeight < el.scrollHeight - 1 })
  }

  useEffect(() => {
    check()
    window.addEventListener('resize', check)
    return () => window.removeEventListener('resize', check)
  }, [hidden, modules.length])

  const border = side === 'right' ? 'order-last border-l' : 'border-r'
  const Open = side === 'right' ? ChevronLeft : ChevronRight
  const Close = side === 'right' ? ChevronRight : ChevronLeft

  if (hidden)
    return (
      <button type="button" aria-label="Pokaż pasek" onClick={() => setHidden(false)} className={`w-8 shrink-0 border-navy bg-panel ${border}`}>
        <Open size={20} className="mx-auto" />
      </button>
    )

  const arrow = (up: boolean) => (
    <button type="button" aria-label={up ? 'Przewiń w górę' : 'Przewiń w dół'} onClick={() => list.current?.scrollBy({ top: up ? -200 : 200, behavior: 'smooth' })} className="shrink-0 py-1 text-warning">
      {up ? <ChevronUp size={20} className="mx-auto" /> : <ChevronDown size={20} className="mx-auto" />}
    </button>
  )

  return (
    <nav aria-label="Moduły" className={`flex w-24 shrink-0 flex-col border-navy bg-panel md:w-52 ${border}`}>
      <button type="button" aria-label="Schowaj pasek" onClick={() => setHidden(true)} className="shrink-0 py-1">
        <Close size={20} className="mx-auto" />
      </button>
      {more.up && arrow(true)}
      <div ref={list} onScroll={check} className="flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto p-2">
        {modules.map(({ id, label, icon: Icon }) => (
          <a
            key={id}
            href={`#${id}`}
            aria-current={id === active ? 'page' : undefined}
            className={`flex flex-col items-center gap-1 rounded p-2 text-center text-xs break-words md:flex-row md:gap-3 md:text-left md:text-sm ${
              id === active ? 'bg-navy text-white' : 'text-slate-400 hover:bg-navy/40'
            }`}
          >
            <Icon size={20} aria-hidden className="shrink-0" />
            <span className="max-w-full min-w-0 hyphens-auto">{label}</span>
          </a>
        ))}
      </div>
      {more.down && arrow(false)}
    </nav>
  )
}
