import { MODULES, type ModuleId } from '../modules'

export default function Sidebar({ active }: { active: ModuleId }) {
  return (
    <nav aria-label="Moduły" className="flex w-20 shrink-0 flex-col gap-1 overflow-y-auto border-r border-navy bg-panel p-2 md:w-52">
      {MODULES.map(({ id, label, icon: Icon }) => (
        <a
          key={id}
          href={`#${id}`}
          aria-current={id === active ? 'page' : undefined}
          className={`flex flex-col items-center gap-1 rounded p-3 text-xs md:flex-row md:gap-3 md:text-sm ${
            id === active ? 'bg-navy text-white' : 'text-slate-400 hover:bg-navy/40'
          }`}
        >
          <Icon size={20} aria-hidden />
          {label}
        </a>
      ))}
    </nav>
  )
}
