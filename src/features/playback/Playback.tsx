import L from 'leaflet'
import { History, Pause, Play, X } from 'lucide-react'
import { useEffect, useState, type RefObject } from 'react'
import { unitIcon } from '../../map/icons'
import { isReports, type IntelReport } from '../reports/model'
import { readHistory, type Snapshot } from './history'

interface Props {
  map: L.Map | null
  liveLayer: RefObject<L.LayerGroup | null>
}

// 1x oznacza minutę historii na sekundę odtwarzania
const STEP_MS = 60_000

function readReports(): IntelReport[] {
  try {
    const stored: unknown = JSON.parse(localStorage.getItem('athenos_reports_v1') ?? '[]')
    return isReports(stored) ? stored : []
  } catch {
    return []
  }
}

export default function Playback({ map, liveLayer }: Props) {
  const [data, setData] = useState<{ history: Snapshot[]; reports: IntelReport[]; start: number; end: number } | null>(null)
  const [time, setTime] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [speed, setSpeed] = useState(1)

  const open = () => {
    const history = readHistory()
    const reports = readReports().filter((r) => r.locationLat !== null && r.locationLng !== null)
    const times = [...history.map((s) => s.t), ...reports.map((r) => Date.parse(r.time))].filter(Number.isFinite)
    const end = Date.now()
    const start = Math.min(end, ...times)
    setData({ history, reports, start, end })
    setTime(start)
  }

  const close = () => {
    setPlaying(false)
    setData(null)
  }

  useEffect(() => {
    const live = liveLayer.current
    if (!map || !data || !live) return
    live.remove()
    return () => {
      live.addTo(map)
    }
  }, [map, data, liveLayer])

  useEffect(() => {
    if (!map || !data) return
    const group = L.layerGroup().addTo(map)
    const snapshot = [...data.history].reverse().find((s) => s.t <= time)
    snapshot?.units.forEach((u) =>
      L.marker([u.lat, u.lng], { icon: unitIcon(u.affiliation, u.type, u.heading), title: u.name }).addTo(group),
    )
    data.reports
      .filter((r) => Date.parse(r.time) <= time)
      .forEach((r) => {
        const label = document.createElement('span')
        label.textContent = r.title
        L.circleMarker([r.locationLat!, r.locationLng!], { radius: 8, color: '#C08A2E' }).bindTooltip(label).addTo(group)
      })
    return () => {
      group.remove()
    }
  }, [map, data, time])

  useEffect(() => {
    if (!playing || !data) return
    const timer = setInterval(() => setTime((t) => Math.min(data.end, t + (STEP_MS * speed) / 4)), 250)
    return () => clearInterval(timer)
  }, [playing, speed, data])

  useEffect(() => {
    if (data && time >= data.end) setPlaying(false)
  }, [time, data])

  if (!data) {
    return (
      <button type="button" onClick={open} className="absolute bottom-6 left-2 z-[1000] flex items-center gap-2 rounded border border-navy bg-panel px-3 py-2 text-sm">
        <History size={16} /> Odtwarzanie
      </button>
    )
  }

  return (
    <div className="absolute right-2 bottom-24 left-2 z-[1000] flex flex-wrap items-center gap-2 rounded border border-warning bg-panel p-2 text-xs">
      <button type="button" aria-label={playing ? 'Pauza' : 'Odtwórz'} className="p-2" onClick={() => {
        if (!playing && time >= data.end) setTime(data.start)
        setPlaying((p) => !p)
      }}>
        {playing ? <Pause size={18} /> : <Play size={18} />}
      </button>
      <select className="rounded border border-navy bg-base p-1" aria-label="Prędkość" value={speed} onChange={(e) => setSpeed(Number(e.target.value))}>
        {[1, 5, 10].map((s) => (
          <option key={s} value={s}>{s}x</option>
        ))}
      </select>
      <input type="range" className="min-w-40 flex-1" aria-label="Oś czasu" min={data.start} max={data.end} value={time} onChange={(e) => setTime(Number(e.target.value))} />
      <span className="font-mono">{new Date(time).toISOString().slice(0, 16).replace('T', ' ')}Z</span>
      <button type="button" aria-label="Zakończ odtwarzanie" className="p-2" onClick={close}>
        <X size={18} />
      </button>
    </div>
  )
}
