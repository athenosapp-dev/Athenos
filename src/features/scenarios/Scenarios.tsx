import { useEffect, useState, type ReactNode } from 'react'
import { getSession, ROLES } from '../../store'

type Item = Record<string, unknown> & { injuries?: Record<string, string>; tourniquetAt?: string; category?: string }

function count(key: string, match: (item: Item) => unknown = () => true) {
  try {
    const list = JSON.parse(localStorage.getItem(key) ?? '[]')
    return Array.isArray(list) ? list.filter(match).length : 0
  } catch {
    return 0
  }
}

interface Scenario {
  title: string
  task: string
  seconds: number
  level: number
  done: () => number
  wrong?: () => number
}

const SCENARIOS: Scenario[] = [
  {
    title: 'Ranny: krwotok z uda', level: 1, seconds: 90,
    task: 'Żołnierze: zaznacz masywne krwawienie na lewym udzie i załóż stazę.',
    done: () => count('athenos_soldiers_v1', (s) => s.injuries?.leftLeg === 'massive' && s.tourniquetAt),
    wrong: () => count('athenos_soldiers_v1', (s) => s.injuries?.rightLeg === 'massive'),
  },
  {
    title: 'Obszar operacji', level: 1, seconds: 90,
    task: 'Mapa: narysuj wielokąt z kategorią „Obszar operacji”.',
    done: () => count('athenos_drawings_v1', (d) => d.category === 'aoo'),
  },
  {
    title: 'Dziennik dyżuru', level: 2, seconds: 45,
    task: 'Raporty: dodaj wpis do dziennika dyżuru.',
    done: () => count('athenos_watchlog_v1'),
  },
]

interface Run {
  scenario: Scenario
  end: number
  done: number
  wrong: number
}

export default function Scenarios({ children }: { children: ReactNode }) {
  const [session, setSession] = useState(getSession)
  const [run, setRun] = useState<Run | null>(null)
  const [result, setResult] = useState<'ok' | 'time' | 'wrong' | null>(null)
  const [now, setNow] = useState(Date.now)

  useEffect(() => {
    const timer = setInterval(() => {
      setNow(Date.now())
      setSession(getSession())
    }, 500)
    return () => clearInterval(timer)
  }, [])

  useEffect(() => {
    if (!run || result) return
    if (run.scenario.done() > run.done) setResult('ok')
    else if ((run.scenario.wrong?.() ?? 0) > run.wrong) setResult('wrong')
    else if (now >= run.end) setResult('time')
  }, [now, run, result])

  const start = (scenario: Scenario) => {
    setResult(null)
    setNow(Date.now())
    setRun({ scenario, end: Date.now() + scenario.seconds * 1000, done: scenario.done(), wrong: scenario.wrong?.() ?? 0 })
  }

  const button = 'rounded border border-navy px-3 py-2'
  const level = session?.mode === 'demo' ? ROLES[session.role].level : 0

  return (
    <div className="flex h-full flex-col">
      <div className="min-h-0 flex-1">{children}</div>
      {level > 0 && (
        <div className="max-h-[35vh] shrink-0 overflow-auto border-t border-navy bg-panel p-2 text-sm">
          {!run ? (
            <details>
              <summary>Scenariusze</summary>
              <div className="mt-2 flex flex-wrap gap-2">
                {SCENARIOS.filter((s) => s.level <= level).map((s) => (
                  <button key={s.title} type="button" className={button} onClick={() => start(s)}>{s.title}</button>
                ))}
              </div>
            </details>
          ) : (
            <div role="status" className="flex flex-wrap items-center gap-2">
              <span className="min-w-0 flex-1 basis-48">
                <b>{result === 'ok' ? 'Zaliczone' : result === 'time' ? 'Nieudane: koniec czasu' : result === 'wrong' ? 'Nieudane: zła noga' : `${Math.max(0, Math.ceil((run.end - now) / 1000))} s`}</b> {run.scenario.task}
              </span>
              {result && <button type="button" className={button} onClick={() => start(run.scenario)}>Spróbuj ponownie</button>}
              <button type="button" className={button} onClick={() => setRun(null)}>Menu</button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
