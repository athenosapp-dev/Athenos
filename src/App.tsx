import { useEffect, useState } from 'react'
import Sidebar from './components/Sidebar'
import TopBar from './components/TopBar'
import OperationsView from './features/operations/OperationsView'
import ReportsView from './features/reports/ReportsView'
import { MODULES } from './modules'
import MapView from './views/MapView'
import Placeholder from './views/Placeholder'

const fromHash = () => MODULES.find((m) => `#${m.id}` === location.hash) ?? MODULES[0]

export default function App() {
  const [module, setModule] = useState(fromHash)

  useEffect(() => {
    const onChange = () => setModule(fromHash())
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])

  return (
    <div className="flex h-full flex-col">
      <TopBar />
      <div className="flex min-h-0 flex-1">
        <Sidebar active={module.id} />
        <main className="min-w-0 flex-1 overflow-auto">
          {module.id === 'map' ? (
            <MapView />
          ) : module.id === 'operations' ? (
            <OperationsView />
          ) : module.id === 'reports' ? (
            <ReportsView />
          ) : (
            <div className="p-4 md:p-6">
              <Placeholder module={module} />
            </div>
          )}
        </main>
      </div>
    </div>
  )
}
