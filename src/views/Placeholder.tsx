import type { AppModule } from '../modules'

export default function Placeholder({ module }: { module: AppModule }) {
  return (
    <section className="max-w-xl rounded border border-navy bg-panel p-6">
      <h1 className="text-xl font-semibold">{module.description}</h1>
      <p className="mt-2 text-sm text-warning">Moduł w budowie. W planie:</p>
      <ul className="mt-2 list-disc pl-5 text-slate-300">
        {module.planned.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </section>
  )
}
