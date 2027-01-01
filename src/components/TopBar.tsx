import { useEffect, useState } from 'react'
import { useThemeMode } from '../ThemeModeContext'

const pad = (n: number) => String(n).padStart(2, '0')

export default function TopBar({ demo }: { demo: string | null }) {
  const [now, setNow] = useState(() => new Date())

  const { redLight, toggle } = useThemeMode()

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])

  const time = `${pad(now.getUTCHours())}:${pad(now.getUTCMinutes())}:${pad(now.getUTCSeconds())}`

  return (
    <header className="flex h-14 shrink-0 items-center justify-between border-b border-navy bg-panel px-4">
      <span className="flex items-center gap-2 text-lg font-bold tracking-[0.3em]">
        <img src="logo.svg" alt="" className="h-9 w-9" />
        <span className="hidden sm:inline">ATHENOS</span>
        {demo && <a href="#settings" title={demo} className="rounded bg-warning px-2 text-xs text-black">DEMO</a>}
      </span>
      <button type="button" onClick={toggle} aria-pressed={redLight} className={`rounded border border-navy px-3 py-1 text-xs font-bold ${redLight ? 'bg-warning text-black' : ''}`}>
        RED-LIGHT
      </button>
      <time dateTime={now.toISOString()} className="font-mono tabular-nums">
        <span className="mr-3 hidden text-sm text-slate-400 sm:inline">
          {now.toISOString().slice(0, 10)}
        </span>
        <span className="text-lg text-warning">{time}Z</span>
      </time>
    </header>
  )
}
