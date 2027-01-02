import { useEffect, useState } from 'react'
import EditGate from './components/EditGate'
import Sidebar, { type NavPosition } from './components/Sidebar'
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

const readPosition = (): NavPosition => {
  const value = localStorage.getItem('athenos_navpos_v1')
  return value === 'top' || value === 'bottom' ? value : 'side'
}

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
  const [position, setPosition] = useState(readPosition)

  useEffect(() => {
    localStorage.setItem('athenos_side_v1', side)
  }, [side])

  useEffect(() => {
    localStorage.setItem('athenos_navpos_v1', position)
  }, [position])

  useEffect(() => {
    const onChange = () => setModule(fromHash())
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])

  return (
    <div className="flex h-full flex-col">
      <TopBar demo={session.mode === 'demo' ? ROLES[session.role].label : null} />
      <div className={`flex min-h-0 flex-1 ${position === 'top' ? 'flex-col' : position === 'bottom' ? 'flex-col-reverse' : 'flex-row'}`}>
        <Sidebar modules={modules} active={module.id} side={side} position={position} />
        <main className="relative min-h-0 min-w-0 flex-1 overflow-auto">
          {module.id === 'map' ? (
            <MapScreen trenches={allowed(session, 'engineering')} sim={session.mode === 'demo' && ROLES[session.role].level >= 2} />
          ) : module.id === 'profile' ? (
            <ProfileView />
          ) : module.id === 'unit' ? (
            <UnitView role={role} onChange={() => setVersion((v) => v + 1)} />
          ) : module.id === 'operations' ? (
            <EditGate key="operations">
              <OperationArea />
              <OperationsView />
            </EditGate>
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
            <EditGate key="soldiers">
              <SoldiersView />
              <EvacPanel />
            </EditGate>
          ) : module.id === 'logistics' ? (
            <EditGate key="logistics">
              <LogisticsView />
              <ForecastPanel />
            </EditGate>
          ) : module.id === 'weather' ? (
            <MetAstroView />
          ) : module.id === 'comms' ? (
            <EditGate key="comms">
              <CommsView />
            </EditGate>
          ) : module.id === 'settings' ? (
            <>
              <SettingsView session={session} side={side} onSide={setSide} />
              <label className="mx-auto block max-w-sm p-4 text-sm">
                Położenie paska nawigacji
                <select value={position} onChange={(e) => setPosition(e.target.value as NavPosition)} className="mt-1 w-full rounded border border-navy bg-panel p-2">
                  <option value="side">Z boku</option>
                  <option value="top">Na górze</option>
                  <option value="bottom">Na dole</option>
                </select>
              </label>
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
