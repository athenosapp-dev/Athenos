import { SECTIONS, type OperationPlan } from './model'

export default function OpordTab({ op, onChange }: { op: OperationPlan; onChange: (patch: Partial<OperationPlan>) => void }) {
  return (
    <div className="space-y-4">
      {SECTIONS.map((s) => (
        <fieldset key={s.id} className="space-y-2 rounded border border-navy p-3">
          <legend className="px-1 font-semibold">{s.title}</legend>
          {Object.entries(s.fields).map(([key, label]) => (
            <label key={key} className="block text-sm">
              {label}
              <textarea className="mt-1 w-full rounded border border-navy bg-base p-2" rows={3} value={op.opord[`${s.id}.${key}`] ?? ''} onChange={(e) => onChange({ opord: { ...op.opord, [`${s.id}.${key}`]: e.target.value } })} />
            </label>
          ))}
        </fieldset>
      ))}
    </div>
  )
}
