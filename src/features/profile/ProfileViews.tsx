import { useState } from 'react'
import { useLocalStorage } from '../../hooks/useLocalStorage'

type Data = Record<string, string>
const isData = (v: unknown): v is Data => !!v && typeof v === 'object' && !Array.isArray(v) && Object.values(v).every((x) => typeof x === 'string')

const LABELS: Data = { Sekcja: 'Moja sekcja', Drużyna: 'Moja drużyna', Pluton: 'Mój pluton', Kompania: 'Moja kompania', Batalion: 'Mój batalion', Pułk: 'Mój pułk', Brygada: 'Moja brygada', Dywizja: 'Moja dywizja', Korpus: 'Mój korpus' }
const ROLE_ECHELON: Data = { soldier: 'Drużyna', squad: 'Drużyna', platoon: 'Pluton', company: 'Kompania', staff: 'Brygada' }

export function unitLabel(role?: string) {
  let echelon = role ? ROLE_ECHELON[role] : ''
  try {
    echelon = JSON.parse(localStorage.getItem('athenos_profile_v1') ?? '{}').echelon || echelon
  } catch {
    // uszkodzony zapis: nazwa domyślna
  }
  return LABELS[echelon] ?? 'Moja jednostka'
}

type Field = [key: string, label: string, type?: string]

const PROFILE: Field[] = [['name', 'Imię i nazwisko'], ['rank', 'Stopień'], ['number', 'Numer służbowy'], ['birth', 'Data urodzenia', 'date'], ['position', 'Funkcja'], ['blood', 'Grupa krwi'], ['allergies', 'Alergie'], ['medicines', 'Przyjmowane leki'], ['contact', 'Kontakt w razie wypadku']]
const UNIT: Field[] = [['echelon', 'Szczebel (wybierz lub wpisz własny)'], ['unit', 'Nazwa jednostki'], ['commander', 'Dowódca'], ['members', 'Skład (jedna osoba w wierszu)', 'area']]

function Card({ title, fields, data, onSave }: { title: string; fields: Field[]; data: Data; onSave: (d: Data) => void }) {
  const [draft, setDraft] = useState<Data | null>(null)
  const shown = draft ?? data
  const button = 'rounded border border-navy px-4 py-2'

  return (
    <section className="mx-auto max-w-lg space-y-3 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-semibold">{title}</h2>
        {draft ? (
          <div className="flex gap-2">
            <button type="button" className={button} onClick={() => { onSave(draft); setDraft(null) }}>Zapisz</button>
            <button type="button" className={button} onClick={() => setDraft(null)}>Anuluj</button>
          </div>
        ) : (
          <button type="button" className={button} onClick={() => setDraft(data)}>Edytuj</button>
        )}
      </div>
      {fields.map(([key, label, type]) => {
        const props = {
          value: shown[key] ?? '',
          readOnly: !draft,
          className: `mt-1 w-full rounded border border-navy bg-transparent px-3 py-2 ${draft ? '' : 'opacity-70'}`,
          onChange: (e: { target: { value: string } }) => setDraft({ ...shown, [key]: e.target.value }),
        }
        return (
          <label key={key} className="block text-sm">
            {label}
            {type === 'area' ? <textarea rows={6} {...props} /> : <input type={type} list={key === 'echelon' ? 'echelons' : undefined} {...props} />}
          </label>
        )
      })}
      <datalist id="echelons">
        {Object.keys(LABELS).map((e) => (
          <option key={e} value={e} />
        ))}
      </datalist>
    </section>
  )
}

export function ProfileView() {
  const [data, setData] = useLocalStorage<Data>('athenos_profile_v1', {}, isData)
  return <Card title="Mój profil" fields={PROFILE} data={data} onSave={setData} />
}

export function UnitView({ role, onChange }: { role?: string; onChange: () => void }) {
  const [data, setData] = useLocalStorage<Data>('athenos_profile_v1', {}, isData)
  const save = (d: Data) => {
    setData(d)
    setTimeout(onChange)
  }
  return (
    <>
      <p className="mx-auto max-w-lg px-4 pt-4 text-sm">Ja: {[data.rank, data.name, data.position].filter(Boolean).join(', ') || 'uzupełnij w zakładce Mój profil'}</p>
      <Card title={unitLabel(role)} fields={UNIT} data={data} onSave={save} />
    </>
  )
}
