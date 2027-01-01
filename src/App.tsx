import { useEffect, useState } from 'react'
import Sidebar from './components/Sidebar'
import TopBar from './components/TopBar'
import AcademyView from './features/academy/AcademyView'
import CommsView from './features/comms/CommsView'
import DataView from './features/data/DataView'
import FortificationsView from './features/fortifications/FortificationsView'
import ForecastPanel from './features/logistics/ForecastPanel'
import LogisticsView from './features/logistics/LogisticsView'
import MetAstroView from './features/metAstro/MetAstroView'
import WindCompass from './features/metAstro/WindCompass'
import OperationsView from './features/operations/OperationsView'
import ReportsView from './features/reports/ReportsView'
import EvacPanel from './features/soldierStatus/EvacPanel'
import SoldiersView from './features/soldierStatus/SoldiersView'
import SupportView from './features/support/SupportView'
import SyncPanel from './features/sync/SyncPanel'
import { MODULES } from './modules'
import MapView from './views/MapView'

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
        <main className="relative min-w-0 flex-1 overflow-auto">
          {module.id === 'map' && <WindCompass />}
          {module.id === 'map' ? (
            <MapView />
          ) : module.id === 'operations' ? (
            <OperationsView />
          ) : module.id === 'reports' ? (
            <ReportsView />
          ) : module.id === 'support' ? (
            <SupportView />
          ) : module.id === 'engineering' ? (
            <FortificationsView />
          ) : module.id === 'data' ? (
            <>
              <DataView />
              <SyncPanel />
            </>
          ) : module.id === 'soldiers' ? (
            <>
              <SoldiersView />
              <EvacPanel />
            </>
          ) : module.id === 'logistics' ? (
            <>
              <LogisticsView />
              <ForecastPanel />
            </>
          ) : module.id === 'weather' ? (
            <MetAstroView />
          ) : module.id === 'comms' ? (
            <CommsView />
          ) : (
            <AcademyView />
          )}
        </main>
      </div>
    </div>
  )
}
