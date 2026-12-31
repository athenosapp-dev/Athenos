import { useEffect, useState } from 'react'

const zulu = (d: Date) => d.toISOString().slice(11, 19) + 'Z'

export default function StatusBar() {
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(id)
  }, [])

  return (
    <header className="flex items-center justify-between border-b border-steel bg-panel px-4 py-3">
      <span className="text-lg font-semibold tracking-wide">ATHENOS</span>
      <time dateTime={now.toISOString()} title="Czas UTC (Zulu)" className="font-mono text-lg tabular-nums">
        {zulu(now)}
      </time>
    </header>
  )
}
