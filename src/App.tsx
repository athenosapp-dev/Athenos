import { useEffect, useState } from 'react'
import MapView from './MapView'
import StatusBar from './StatusBar'
import { modules } from './modules'

const fromHash = () => modules.find((m) => m.id === location.hash.slice(1)) ?? modules[0]

export default function App() {
  const [active, setActive] = useState(fromHash)

  useEffect(() => {
    const onChange = () => setActive(fromHash())
    addEventListener('hashchange', onChange)
    return () => removeEventListener('hashchange', onChange)
  }, [])

  return (
    <div className="flex h-dvh flex-col">
      <StatusBar />
      <div className="flex min-h-0 flex-1 flex-col-reverse md:flex-row">
        <nav aria-label="Moduły" className="flex border-steel bg-panel max-md:border-t md:w-48 md:flex-col md:border-r">
          {modules.map(({ id, label, icon: Icon }) => (
            <a
              key={id}
              href={`#${id}`}
              aria-current={id === active.id ? 'page' : undefined}
              className="flex flex-1 flex-col items-center gap-1 px-4 py-3 text-sm text-muted hover:text-ink aria-[current=page]:bg-steel aria-[current=page]:text-ink md:flex-none md:flex-row md:gap-3"
            >
              <Icon size={20} aria-hidden />
              {label}
            </a>
          ))}
        </nav>
        <main className="min-h-0 flex-1 overflow-auto">
          {active.id === 'mapa' ? (
            <MapView />
          ) : (
            <div className="p-6">
              <h1 className="text-2xl font-semibold">{active.label}</h1>
              <p className="mt-2 text-muted">{active.scope}</p>
              <p className="mt-4 text-amber">W budowie ({active.phase}).</p>
            </div>
          )}
        </main>
      </div>
    </div>
  )
}
