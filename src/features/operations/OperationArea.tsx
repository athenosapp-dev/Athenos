export default function OperationArea() {
  let names: string[] = []
  try {
    const drawings = JSON.parse(localStorage.getItem('athenos_drawings_v1') ?? '[]')
    names = drawings.filter((d: { category: string }) => d.category === 'aoo').map((d: { name: string }) => d.name)
  } catch {
    // uszkodzony zapis: pusta lista
  }
  return (
    <section className="mx-auto max-w-4xl space-y-2 p-4">
      <h2 className="text-lg font-semibold">Obszar operacji</h2>
      <p className="text-sm">{names.join(', ') || 'Nie zaznaczono. Na mapie wybierz narzędzie wielokąta i kategorię „Obszar operacji”.'}</p>
      <a href="#map" className="inline-block rounded border border-navy px-4 py-2 text-sm">Otwórz mapę</a>
    </section>
  )
}
