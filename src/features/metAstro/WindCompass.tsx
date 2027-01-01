import { useState } from 'react'
import { isWeather, type Weather } from './weather'

function read(): Weather | null {
  try {
    const stored: unknown = JSON.parse(localStorage.getItem('athenos_weather_v1') ?? 'null')
    return isWeather(stored) && stored.updatedAt ? stored : null
  } catch {
    return null
  }
}

export default function WindCompass() {
  const [weather] = useState(read)
  if (!weather) return null

  return (
    <a href="#weather" title={`Wiatr z ${weather.windFrom}°, ${weather.windSpeed} m/s, dane z ${weather.updatedAt.slice(0, 16).replace('T', ' ')}Z`} className="absolute top-24 left-2 z-[1000] flex flex-col items-center rounded border border-navy bg-panel p-1 text-xs">
      {/* Strzałka pokazuje, dokąd wieje */}
      <span className="text-xl leading-none" style={{ transform: `rotate(${weather.windFrom + 180}deg)` }}>↑</span>
      {weather.windSpeed} m/s
    </a>
  )
}
