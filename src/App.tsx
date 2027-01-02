import { useEffect, useState } from 'react'
import Sidebar from './components/Sidebar'
import TopBar from './components/TopBar'
import AcademyView from './features/academy/AcademyView'
import CommsView from './features/comms/CommsView'
import DataView from './features/data/DataView'
import FortificationsView from './features/fortifications/FortificationsView'
import LockForm from './features/lock/LockForm'
import ForecastPanel from './features/logistics/ForecastPanel'
import LogisticsView from './features/logistics/LogisticsView'
import MetAstroView from './features/metAstro/MetAstroView'
import WindCompass from './features/metAstro/WindCompass'
import OperationArea from './features/operations/OperationArea'
import OperationsView from './features/operations/OperationsView'
import { ProfileView, unitLabel, UnitView } from './features/profile/ProfileViews'
import ReportsView from './features/reports/ReportsView'
import SimPanel from './features/simulation/SimPanel'
import EvacPanel from './features/soldierStatus/EvacPanel'
import SoldiersView from './features/soldierStatus/SoldiersView'
import SupportView from './features/support/SupportView'
import SyncPanel from './features/sync/SyncPanel'
import SettingsView, { type Side } from './features/settings/SettingsView'
import StartScreen from './features/start/StartScreen'
import WatchLog from './features/watchLog/WatchLog'
import { MIN_LEVEL, MODULES } from './modules'
import { getSession, ROLES, type Session } from './store'
import MapView from './views/MapView'

const allowed = (session: Session, id: keyof typeof MIN_LEVEL) => session.mode === 'live' || MIN_LEVEL[id] <= ROLES[session.role].level

// Okopy są teraz częścią mapy, nie osobną zakładką
const available = (session: Session) => MODULES.filter((m) => m.id !== 'engineering' && allowed(session, m.id))

const readSide = (): Side => (localStorage.getItem('athenos_side_v1') === 'right' ? 'right' : 'left')

export default function App() {
  const [session, setSession] = useState(getSession)
  return session ? <Shell session={session} /> : <StartScreen onStart={setSession} />
}

function MapScreen({ trenches, sim }: { trenches: boolean; sim: boolean }) {
  const [tool, setTool] = useState<'map' | 'trench'>('map')
  return (
    <div className="flex h-full flex-col">
      {trenches && (
        <div className="flex shrink-0 gap-1 border-b border-navy bg-panel p-1 text-sm">
          {([['map', 'Mapa'], ['trench', 'Okopy']] as const).map(([id, label]) => (
            <button key={id} type="button" aria-pressed={tool === id} onClick={() => setTool(id)} className={`flex-1 rounded p-2 ${tool === id ? 'bg-navy' : 'text-slate-400'}`}>{label}</button>
          ))}
        </div>
      )}
      {sim && tool === 'map' && <SimPanel />}
      <div className="relative min-h-0 flex-1 overflow-auto">
        {tool === 'map' ? (
          <>
            <WindCompass />
            <MapView />
          </>
        ) : (
          <FortificationsView />
        )}
      </div>
    </div>
  )
}

function Shell({ session }: { session: Session }) {
  const role = session.mode === 'demo' ? session.role : undefined
  const [, setVersion] = useState(0)
  const modules = available(session).map((m) => (m.id === 'unit' ? { ...m, label: unitLabel(role) } : m))
  const fromHash = () => modules.find((m) => `#${m.id}` === location.hash) ?? modules[0]
  const [module, setModule] = useState(fromHash)
  const [side, setSide] = useState(readSide)

  useEffect(() => {
    localStorage.setItem('athenos_side_v1', side)
  }, [side])

  useEffect(() => {
    const onChange = () => setModule(fromHash())
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])

  return (
    <div className="flex h-full flex-col">
      <TopBar demo={session.mode === 'demo' ? ROLES[session.role].label : null} />
      <div className="flex min-h-0 flex-1">
        <Sidebar modules={modules} active={module.id} side={side} />
        <main className="relative min-w-0 flex-1 overflow-auto">
          {module.id === 'map' ? (
            <MapScreen trenches={allowed(session, 'engineering')} sim={session.mode === 'demo' && ROLES[session.role].level >= 2} />
          ) : module.id === 'profile' ? (
            <ProfileView />
          ) : module.id === 'unit' ? (
            <UnitView role={role} onChange={() => setVersion((v) => v + 1)} />
          ) : module.id === 'operations' ? (
            <>
              <OperationArea />
              <OperationsView />
            </>
          ) : module.id === 'reports' ? (
            <>
              <ReportsView />
              <WatchLog />
            </>
          ) : module.id === 'support' ? (
            <SupportView />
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
          ) : module.id === 'settings' ? (
            <>
              <SettingsView session={session} side={side} onSide={setSide} />
              {session.mode === 'live' && <LockForm locked={false} />}
            </>
          ) : (
            <AcademyView />
          )}
        </main>
      </div>
    </div>
  )
}
