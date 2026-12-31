import { useState } from 'react'
import { unitIcon } from '../../map/icons'
import type { Affiliation, UnitType } from '../../types'
import { ALPHABET, CARDS, DIGITS } from './content'

const SYMBOLS: [string, Affiliation, UnitType][] = [
  ['Siły własne – piechota', 'friendly', 'infantry'],
  ['Przeciwnik – piechota', 'hostile', 'infantry'],
  ['Pancerne', 'friendly', 'armor'],
  ['Artyleria', 'friendly', 'artillery'],
  ['BSP / dron', 'friendly', 'uav'],
  ['Punkt dowodzenia', 'friendly', 'command'],
]

export default function CheatSheets({ onCopy }: { onCopy: (text: string) => void }) {
  const [query, setQuery] = useState('')
  const q = query.trim().toLowerCase()

  return (
    <div className="space-y-4">
      <section className="rounded border border-navy p-3">
        <h2 className="font-semibold">Alfabet fonetyczny NATO</h2>
        <input className="my-2 w-full rounded border border-navy bg-base p-2 text-sm" placeholder="Szukaj litery lub słowa" aria-label="Szukaj litery" value={query} onChange={(e) => setQuery(e.target.value)} />
        <ul className="grid grid-cols-2 gap-1 sm:grid-cols-4">
          {ALPHABET.filter((w) => !q || (q.length === 1 ? w[0].toLowerCase() === q : w.toLowerCase().includes(q))).map((w) => (
            <li key={w}><b className="text-warning">{w[0]}</b> {w}</li>
          ))}
        </ul>
        <p className="mt-3 text-sm">Cyfry: {DIGITS.map((d, i) => `${i} ${d}`).join(' · ')}</p>
      </section>
      {CARDS.map((card) => (
        <section key={card.title} className="rounded border border-navy p-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-semibold">{card.title}</h2>
            <button type="button" className="rounded border border-navy px-2 py-1 text-xs" onClick={() => onCopy([card.title, ...card.rows.map(([k]) => `${k}: `)].join('\n'))}>Kopiuj wzór</button>
          </div>
          <table className="mt-2 w-full text-sm">
            <tbody>
              {card.rows.map(([key, text]) => (
                <tr key={key} className="border-t border-navy">
                  <th className="w-10 p-2 text-left align-top text-warning">{key}</th>
                  <td className="p-2">{text}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      ))}
      <section className="rounded border border-navy p-3">
        <h2 className="font-semibold">Znaki w aplikacji (uproszczone)</h2>
        <ul className="mt-3 grid gap-4 sm:grid-cols-3">
          {SYMBOLS.map(([label, affiliation, type]) => (
            <li key={label} className="flex items-center gap-3 text-sm">
              {/* Stały, własny SVG aplikacji – bez danych od użytkownika */}
              <span dangerouslySetInnerHTML={{ __html: String(unitIcon(affiliation, type, 0).options.html) }} />
              {label}
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
