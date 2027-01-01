import SunCalc from 'suncalc'
import { useState } from 'react'
import { useLocalStorage } from '../../hooks/useLocalStorage'
import LocationPicker from '../reports/LocationPicker'
import { EMPTY_WEATHER, isWeather, toKnots, type Weather } from './weather'

const field = 'mt-1 w-full min-w-0 rounded border border-navy bg-base p-2 text-sm'

const zulu = (date: Date) => (Number.isNaN(date.getTime()) ? 'brak' : `${date.toISOString().slice(5, 16).replace('T', ' ')}Z`)

export default function MetAstroView() {
  const [weather, setWeather] = useLocalStorage<Weather>('athenos_weather_v1', EMPTY_WEATHER, isWeather)
  const [at, setAt] = useState({ lat: 52, lng: 19 })
  const [day, setDay] = useState(() => new Date().toISOString().slice(0, 10))

  const noon = new Date(`${day}T12:00:00Z`)
  // Południe lokalne słoneczne, żeby wyniki dotyczyły wybranej daty także daleko od Greenwich
  const date = new Date(noon.getTime() - (at.lng / 15) * 3_600_000)
  const today = SunCalc.getTimes(date, at.lat, at.lng)
  const next = SunCalc.getTimes(new Date(date.getTime() + 86_400_000), at.lat, at.lng)
  const moon = SunCalc.getMoonIllumination(date)

  const rows = [
    ['BMNT (świt żeglarski)', zulu(today.nauticalDawn)],
    ['Wschód słońca', zulu(today.sunrise)],
    ['Zachód słońca', zulu(today.sunset)],
    ['EENT (zmierzch żeglarski)', zulu(today.nauticalDusk)],
    ['Okno NVG (noc)', `${zulu(today.nauticalDusk)} – ${zulu(next.nauticalDawn)}`],
    ['Oświetlenie Księżyca', `${Math.round(moon.fraction * 100)}%`],
  ]

  const number = (key: 'windFrom' | 'windSpeed' | 'clouds' | 'visibility', label: string, max: number) => (
    <label className="block text-sm">
      {label}
      <input className={field} type="number" min={0} max={max} value={weather[key]} onChange={(e) => setWeather({ ...weather, [key]: Math.min(max, Math.max(0, Number(e.target.value))), updatedAt: new Date().toISOString() })} />
    </label>
  )

  return (
    <div className="mx-auto max-w-4xl space-y-4 p-4">
      <section className="space-y-2 rounded border border-navy p-3">
        <h2 className="font-semibold">Słońce i Księżyc</h2>
        <label className="block text-sm">Data<input className={field} type="date" value={day} onChange={(e) => e.target.value && setDay(e.target.value)} /></label>
        <p className="font-mono text-xs">Punkt: {at.lat.toFixed(3)}, {at.lng.toFixed(3)} (kliknij mapę, aby zmienić)</p>
        <LocationPicker lat={at.lat} lng={at.lng} onPick={(lat, lng) => setAt({ lat, lng })} />
        <table className="w-full text-sm">
          <tbody>
            {rows.map(([label, value]) => (
              <tr key={label} className="border-t border-navy">
                <th className="p-2 text-left font-normal">{label}</th>
                <td className="p-2 font-mono">{value}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="text-xs text-slate-400">Wartości przybliżone. Przydatność noktowizji zależy też od zachmurzenia i sztucznego światła.</p>
      </section>
      <section className="space-y-2 rounded border border-navy p-3">
        <h2 className="font-semibold">Warunki lokalne (wpisywane ręcznie)</h2>
        <div className="grid gap-2 sm:grid-cols-2">
          {number('windFrom', 'Wiatr z kierunku (°)', 359)}
          {number('windSpeed', 'Prędkość wiatru (m/s)', 100)}
          {number('clouds', 'Zachmurzenie (%)', 100)}
          {number('visibility', 'Widzialność (km)', 100)}
          <label className="block text-sm">
            Opady
            <select className={field} value={weather.precipitation} onChange={(e) => setWeather({ ...weather, precipitation: e.target.value, updatedAt: new Date().toISOString() })}>
              {['brak', 'mżawka', 'deszcz', 'śnieg', 'burza'].map((p) => <option key={p}>{p}</option>)}
            </select>
          </label>
        </div>
        <p className="text-sm">{toKnots(weather.windSpeed).toFixed(1)} kt · {weather.updatedAt ? `zapisano ${weather.updatedAt.slice(0, 16).replace('T', ' ')}Z` : 'brak danych'}</p>
      </section>
    </div>
  )
}
