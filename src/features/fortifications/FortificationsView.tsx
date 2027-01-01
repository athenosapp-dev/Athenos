import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { useEffect, useRef, useState } from 'react'
import { useLocalStorage } from '../../hooks/useLocalStorage'
import { estimate, lengthOf, snap, SOILS, withTraverses, type Point, type Soil } from './trenchMath'

const ELEMENTS = { shelter: 'Ukrycie schronowe', communication: 'Rów łączący (wejście)', medical: 'Punkt medyczny' } as const
type ElementType = keyof typeof ELEMENTS

interface Project {
  id: string
  name: string
  points: Point[]
  straight: number
  width: number
  angle: 60 | 90
  depth: number
  bottom: number
  diggers: number
  soil: Soil
  elements: { type: ElementType; at: Point }[]
}

const empty = (): Project => ({
  id: `${Date.now()}`, name: 'Nowy projekt', points: [], straight: 7, width: 2, angle: 90,
  depth: 1.6, bottom: 0.8, diggers: 8, soil: 'clay', elements: [],
})

const isProjects = (value: unknown): value is Project[] =>
  Array.isArray(value) && value.every((p) => p && typeof p.id === 'string' && Array.isArray(p.points) && Array.isArray(p.elements) && p.soil in SOILS)

const field = 'mt-1 w-full min-w-0 rounded border border-navy bg-base p-2 text-sm'
const button = 'rounded border border-navy px-3 py-2 text-sm'

export default function FortificationsView() {
  const [projects, setProjects] = useLocalStorage<Project[]>('athenos_fortifications_v1', [], isProjects)
  const [draft, setDraft] = useState<Project>(() => projects[0] ?? empty())
  const [mode, setMode] = useState<'line' | ElementType>('line')
  const [baseView, setBaseView] = useState(false)
  const [message, setMessage] = useState('')
  const [map, setMap] = useState<L.Map | null>(null)
  const container = useRef<HTMLDivElement>(null)
  const set = (patch: Partial<Project>) => {
    setMessage('')
    setDraft((d) => ({ ...d, ...patch }))
  }

  const trench = withTraverses(draft.points, draft.straight, draft.width, draft.angle)
  const length = lengthOf(trench)
  const result = estimate(length, draft.depth, draft.bottom, draft.diggers, draft.soil)

  useEffect(() => {
    const start = draft.points[0]
    const instance = L.map(container.current!).setView(start ?? [52, 19], start ? 18 : 6)
    L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', { attribution: 'Tiles &copy; Esri', maxNativeZoom: 18, maxZoom: 21 }).addTo(instance)
    instance.doubleClickZoom.disable()
    setMap(instance)
    return () => {
      instance.remove()
    }
  }, [])

  useEffect(() => {
    if (!map) return
    const onClick = (e: L.LeafletMouseEvent) => {
      const at: Point = [e.latlng.lat, e.latlng.lng]
      // Przy małym przybliżeniu jedno kliknięcie dawałoby kilometry okopu
      if (mode === 'line' && map.getZoom() < 15) return setMessage('Przybliż mapę, aby rysować')
      setMessage('')
      setDraft((d) => {
        if (mode === 'line') return { ...d, points: [...d.points, at] }
        if (d.points.length < 2) return d
        const onTrench = snap(at, withTraverses(d.points, d.straight, d.width, d.angle))
        return { ...d, elements: [...d.elements, { type: mode, at: onTrench }] }
      })
    }
    map.on('click', onClick)
    return () => {
      map.off('click', onClick)
    }
  }, [map, mode])

  useEffect(() => {
    if (!map) return
    const group = L.layerGroup().addTo(map)
    L.polyline(baseView ? draft.points : trench, { color: '#C08A2E', weight: 4, interactive: false }).addTo(group)
    draft.points.forEach((p) => L.circleMarker(p, { radius: 3, color: '#FFFFFF', interactive: false }).addTo(group))
    draft.elements.forEach((e) =>
      L.circleMarker(e.at, { radius: 7, color: '#3B82F6', fillOpacity: 0.9 }).bindTooltip(ELEMENTS[e.type]).addTo(group),
    )
    return () => {
      group.remove()
    }
  }, [map, draft, baseView])

  const save = () => {
    setProjects((all) => (all.some((p) => p.id === draft.id) ? all.map((p) => (p.id === draft.id ? draft : p)) : [draft, ...all]))
    setMessage('Zapisano')
  }

  const open = (project: Project) => {
    set(project)
    if (project.points[0]) map?.setView(project.points[0], 18)
  }

  const number = (key: 'straight' | 'width' | 'depth' | 'bottom' | 'diggers', label: string, min: number, step: number) => (
    <label className="block text-sm">
      {label}
      <input className={field} type="number" min={min} step={step} value={draft[key]} onChange={(e) => set({ [key]: Math.max(0, Number(e.target.value)) })} />
    </label>
  )

  return (
    <div className="flex flex-col gap-3 p-4 lg:flex-row">
      <div className="min-w-0 flex-1 space-y-2">
        <div className="flex flex-wrap gap-2">
          <select className="rounded border border-navy bg-base p-2 text-sm" aria-label="Tryb kliknięcia" value={mode} onChange={(e) => setMode(e.target.value as 'line' | ElementType)}>
            <option value="line">Rysuj przebieg okopu</option>
            {Object.entries(ELEMENTS).map(([id, label]) => (
              <option key={id} value={id}>Dodaj: {label}</option>
            ))}
          </select>
          <button type="button" className={button} aria-pressed={baseView} onClick={() => setBaseView((v) => !v)}>{baseView ? 'Linia bazowa' : 'Układ z trawersami'}</button>
          <button type="button" className={button} onClick={() => set({ points: draft.points.slice(0, -1) })}>Cofnij punkt</button>
          <button type="button" className={button} onClick={() => set({ elements: draft.elements.slice(0, -1) })}>Cofnij element</button>
        </div>
        <p role="status" className="text-sm text-warning">{message}</p>
        <div ref={container} className="isolate h-[60vh] rounded border border-navy" />
      </div>
      <div className="space-y-3 lg:w-72 lg:shrink-0">
        <label className="block text-sm">
          Nazwa projektu
          <input className={field} value={draft.name} onChange={(e) => set({ name: e.target.value })} />
        </label>
        <div className="grid grid-cols-2 gap-2">
          {number('straight', 'Odcinek prosty (m)', 1, 0.5)}
          {number('width', 'Trawers (m)', 0.5, 0.5)}
          <label className="block text-sm">
            Kąt
            <select className={field} value={draft.angle} onChange={(e) => set({ angle: Number(e.target.value) as 60 | 90 })}>
              <option value={90}>90°</option>
              <option value={60}>60°</option>
            </select>
          </label>
          <label className="block text-sm">
            Grunt
            <select className={field} value={draft.soil} onChange={(e) => set({ soil: e.target.value as Soil })}>
              {Object.entries(SOILS).map(([id, s]) => (
                <option key={id} value={id}>{s.label}</option>
              ))}
            </select>
          </label>
          {number('depth', 'Głębokość (m)', 0.2, 0.1)}
          {number('bottom', 'Szer. dna (m)', 0.3, 0.1)}
          {number('diggers', 'Kopiący', 1, 1)}
        </div>
        <dl className="rounded border border-navy bg-panel p-3 text-sm">
          <div>Długość: <b>{Math.round(length)} m</b></div>
          <div>Szerokość góry: <b>{result.top.toFixed(1)} m</b></div>
          <div>Urobek: <b>{result.volume.toFixed(1)} m³</b></div>
          <div>Worki z piaskiem: <b>{result.sandbags}</b></div>
          <div>Belki / stojaki: <b>{result.beams}</b></div>
          <div>Czas: <b>{Math.floor(result.minutes / 60)} h {result.minutes % 60} min</b></div>
        </dl>
        <p className="text-xs text-warning">Wyniki orientacyjne, bez przerw i zmian. Wykop głębszy niż 1 m wymaga zabezpieczenia ścian. Przed kopaniem sprawdź instalacje i uzyskaj zgodę.</p>
        <div className="flex flex-wrap gap-2">
          <button type="button" className="rounded bg-navy px-3 py-2 text-sm" onClick={save}>Zapisz</button>
          <button type="button" className={button} onClick={() => set(empty())}>Nowy</button>
        </div>
        {projects.map((p) => (
          <div key={p.id} className="flex gap-2 text-sm">
            <button type="button" className={`${button} min-w-0 flex-1 truncate text-left`} onClick={() => open(p)}>{p.name}</button>
            <button type="button" className={`${button} text-hostile`} onClick={() => window.confirm(`Usunąć "${p.name}"?`) && setProjects((all) => all.filter((x) => x.id !== p.id))}>Usuń</button>
          </div>
        ))}
      </div>
    </div>
  )
}
