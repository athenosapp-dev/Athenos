import { useLocalStorage } from '../../hooks/useLocalStorage'
import { STEPS } from './content'

const isProgress = (value: unknown): value is string[] => Array.isArray(value) && value.every((v) => typeof v === 'string')

export default function Tutorial() {
  const [done, setDone] = useLocalStorage<string[]>('athenos_tutorial_progress_v1', [], isProgress)
  const count = STEPS.filter((s) => done.includes(s.id)).length

  return (
    <div className="space-y-3">
      <p className="text-sm">Postęp: {count} z {STEPS.length}</p>
      <progress className="h-2 w-full" value={count} max={STEPS.length} />
      {STEPS.map((step, i) => (
        <div key={step.id} className="flex items-center gap-3 rounded border border-navy p-3 text-sm">
          <input type="checkbox" className="h-5 w-5" aria-label={step.label} checked={done.includes(step.id)} onChange={(e) => setDone((all) => (e.target.checked ? [...all, step.id] : all.filter((id) => id !== step.id)))} />
          <span className="flex-1">{i + 1}. {step.label}</span>
          <a href={step.href} className="underline">Przejdź</a>
        </div>
      ))}
    </div>
  )
}
