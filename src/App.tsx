import { useEffect, useState } from 'react'
import Sidebar from './components/Sidebar'
import TopBar from './components/TopBar'
import { MODULES } from './modules'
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
        <main className="flex-1 overflow-auto p-4 md:p-6">
          <Placeholder module={module} />
        </main>
      </div>
    </div>
  )
}
