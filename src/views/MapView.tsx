import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { Copy, List, MapPinPlus } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { CATEGORIES, isDrawings, type Drawing, type Point } from '../drawings'
import { useHistoryRecorder } from '../features/playback/history'
import Playback from '../features/playback/Playback'
import { useSupportLayer } from '../features/support/useSupportLayer'
import { useLocalStorage } from '../hooks/useLocalStorage'
import { findConflicts } from '../map/conflicts'
import { formatLatLng, toMgrs } from '../map/coords'
import { applyDecay } from '../map/decay'
import { unitIcon } from '../map/icons'
import { useDrawingLayer } from '../map/useDrawingLayer'
import { useThemeMode } from '../ThemeModeContext'
import { AFFILIATIONS, UNIT_TYPES, type UnitMarker } from '../types'
import DrawingsPanel from './DrawingsPanel'
import MapToolbar, { type Tool, type ToolOptions } from './MapToolbar'
import MeasureTool from './MeasureTool'
import UnitForm from './UnitForm'
import UnitList from './UnitList'

const isUnits = (value: unknown): value is UnitMarker[] =>
  Array.isArray(value) &&
  value.every(
    (u) =>
      u && typeof u.id === 'string' && typeof u.name === 'string' &&
      Number.isFinite(u.lat) && Number.isFinite(u.lng) &&
      u.affiliation in AFFILIATIONS && u.type in UNIT_TYPES,
  )

const newId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`

const tiles = (url: string, attribution: string, maxNativeZoom: number) =>
  L.tileLayer(url, { attribution, maxNativeZoom, maxZoom: 19 })

const position = (at: L.LatLng) => {
  const { lat, lng } = at.wrap()
  return { lat, lng, mgrs: toMgrs(lat, lng) }
}

export default function MapView() {
  const container = useRef<HTMLDivElement>(null)
  const map = useRef<L.Map | null>(null)
  const layer = useRef<L.LayerGroup | null>(null)
  const [units, setUnits] = useLocalStorage<UnitMarker[]>('athenos_units_v1', [], isUnits)
  const [adding, setAdding] = useState(false)
  const [editing, setEditing] = useState<UnitMarker | null>(null)
  const [cursor, setCursor] = useState({ lat: 52, lng: 19, mgrs: toMgrs(52, 19) })
  const [panelOpen, setPanelOpen] = useState(() => window.innerWidth >= 768)
  const [status, setStatus] = useState('')

  const [leaflet, setLeaflet] = useState<L.Map | null>(null)
  const [drawings, setDrawings] = useLocalStorage<Drawing[]>('athenos_drawings_v1', [], isDrawings)
  const [tool, setTool] = useState<Tool>(null)
  const [options, setOptions] = useState<ToolOptions>({ category: 'zone', radius: 1000, unitId: '' })
  const [points, setPoints] = useState<Point[]>([])
  const [tab, setTab] = useState<'units' | 'drawings'>('units')
  useDrawingLayer(leaflet, drawings, units)
  useSupportLayer(leaflet)
  useHistoryRecorder(units)
  const conflicts = findConflicts(units, drawings)
  const { redLight } = useThemeMode()
  const [minute, setMinute] = useState(0)

  useEffect(() => {
    const timer = setInterval(() => setMinute((m) => m + 1), 60_000)
    return () => clearInterval(timer)
  }, [])

  // W trybie nocnym panel boczny zwija się; przycisk listy nadal go otwiera
  useEffect(() => {
    if (redLight) setPanelOpen(false)
  }, [redLight])

  const selectTool = (next: Tool) => {
    setTool(next)
    setPoints([])
    setAdding(false)
    const first = Object.entries(CATEGORIES).find(([, c]) => c.kind === next)
    if (first) setOptions((o) => ({ ...o, category: first[0] as ToolOptions['category'] }))
  }

  const addDrawing = (shape: Point[], extra: Partial<Drawing> = {}, category = options.category) => {
    const { label, color } = CATEGORIES[category]
    setDrawings((all) => [...all, { id: newId(), name: `${label} ${all.length + 1}`, category, color, visible: true, points: shape, ...extra }])
    setTab('drawings')
  }

  const finish = () => {
    addDrawing(points)
    selectTool(null)
    setPanelOpen(true)
  }

  const addRing = (center: Point, unitId?: string) => {
    addDrawing([center], { radius: options.radius, unitId }, 'ring')
    setPanelOpen(true)
  }

  const changeOptions = (next: ToolOptions) => {
    const unit = units.find((u) => u.id === next.unitId)
    setOptions({ ...next, unitId: '' })
    if (unit) addRing([unit.lat, unit.lng], unit.id)
  }

  useEffect(() => {
    if (!leaflet || !tool) return
    const onClick = (e: L.LeafletMouseEvent) => {
      const { lat, lng } = e.latlng.wrap()
      if (tool === 'ring') addRing([lat, lng])
      else setPoints((all) => [...all, [lat, lng]])
    }
    leaflet.on('click', onClick)
    leaflet.doubleClickZoom.disable()
    leaflet.getContainer().style.cursor = 'crosshair'
    return () => {
      leaflet.off('click', onClick)
      leaflet.doubleClickZoom.enable()
      leaflet.getContainer().style.cursor = ''
    }
  }, [leaflet, tool, options])

  // Podgląd kształtu w trakcie rysowania
  useEffect(() => {
    if (!leaflet || !tool || tool === 'measure') return
    const preview = L.polyline(points, { color: '#FFFFFF', weight: 2, dashArray: '4 4', interactive: false }).addTo(leaflet)
    return () => {
      preview.remove()
    }
  }, [leaflet, tool, points])

  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setStatus('Skopiowano')
    } catch {
      setStatus('Nie udało się skopiować')
    }
    setTimeout(() => setStatus(''), 2000)
  }

  useEffect(() => {
    const instance = L.map(container.current!).setView([52, 19], 6)
    const dark = tiles('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', '&copy; OpenStreetMap &copy; CARTO', 19)
    const topo = tiles('https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png', '&copy; OpenStreetMap, SRTM &copy; OpenTopoMap (CC-BY-SA)', 17)
    const satellite = tiles('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', 'Tiles &copy; Esri', 18)
    dark.addTo(instance)
    L.control.layers({ Ciemna: dark, Topograficzna: topo, Satelitarna: satellite }).addTo(instance)
    instance.on('mousemove', (e) => setCursor(position(e.latlng)))
    instance.on('contextmenu', (e) => {
      const at = position(e.latlng)
      setCursor(at)
      void copy(`${formatLatLng(at.lat, at.lng)} | ${at.mgrs}`)
    })
    layer.current = L.layerGroup().addTo(instance)
    map.current = instance
    setLeaflet(instance)
    const observer = new ResizeObserver(() => instance.invalidateSize())
    observer.observe(container.current!)
    return () => {
      observer.disconnect()
      instance.remove()
    }
  }, [])

  useEffect(() => {
    const instance = map.current!
    const onClick = (e: L.LeafletMouseEvent) => {
      if (!adding) return
      setEditing({
        id: newId(),
        name: '',
        affiliation: 'friendly',
        type: 'infantry',
        notes: '',
        heading: 0,
        lastUpdated: new Date().toISOString(),
        ...position(e.latlng),
      })
      setAdding(false)
      setTab('units')
      setPanelOpen(true)
    }
    instance.on('click', onClick)
    instance.getContainer().style.cursor = adding ? 'crosshair' : ''
    return () => {
      instance.off('click', onClick)
    }
  }, [adding])

  useEffect(() => {
    layer.current!.clearLayers()
    units.forEach((unit) => {
      const label = document.createElement('span')
      label.textContent = unit.name
      const marker = L.marker([unit.lat, unit.lng], {
        icon: unitIcon(unit.affiliation, unit.type, unit.heading),
        draggable: true,
        title: unit.name,
      })
        .bindTooltip(label)
        .on('click', () => {
          setEditing(unit)
          setTab('units')
          setPanelOpen(true)
        })
        .on('dragend', () => {
          const moved = { ...position(marker.getLatLng()), lastUpdated: new Date().toISOString() }
          setUnits((all) => all.map((u) => (u.id === unit.id ? { ...u, ...moved } : u)))
          setEditing((current) => (current?.id === unit.id ? { ...current, ...moved } : current))
        })
      if (unit.affiliation === 'hostile') {
        applyDecay(marker, unit, () =>
          setUnits((all) => all.map((u) => (u.id === unit.id ? { ...u, lastUpdated: new Date().toISOString() } : u))),
        )
      }
      marker.addTo(layer.current!)
    })
  }, [units, setUnits, minute])

  const save = (unit: UnitMarker) => {
    setUnits((all) => (all.some((u) => u.id === unit.id) ? all.map((u) => (u.id === unit.id ? unit : u)) : [...all, unit]))
    setEditing(null)
  }

  const remove = () => {
    setUnits((all) => all.filter((u) => u.id !== editing?.id))
    setDrawings((all) => all.filter((d) => !d.unitId || d.unitId !== editing?.id))
    setEditing(null)
  }

  return (
    <div className="flex h-full">
      <div className="relative isolate min-w-0 flex-1">
        <div ref={container} className="h-full w-full" />
        <div className="absolute top-3 left-14 z-[1000] flex gap-2">
          <button type="button" onClick={() => {
            setTool(null)
            setPoints([])
            setAdding((a) => !a)
          }} aria-pressed={adding} className={`flex items-center gap-2 rounded border border-navy px-3 py-2 text-sm ${adding ? 'bg-warning text-black' : 'bg-panel'}`}>
            <MapPinPlus size={16} />
            {adding ? 'Kliknij na mapie' : 'Dodaj jednostkę'}
          </button>
          <button type="button" onClick={() => setPanelOpen((o) => !o)} aria-label="Panel boczny" aria-pressed={panelOpen} className="rounded border border-navy bg-panel p-2">
            <List size={20} />
          </button>
        </div>
        {conflicts.length > 0 && (
          <div role="alert" className="absolute top-28 left-14 z-[1000] max-w-xs rounded border-2 border-hostile bg-panel p-2 text-sm text-warning">
            <b>Konflikt stref</b>
            {conflicts.map((c, i) => (
              <div key={i}>{c}</div>
            ))}
          </div>
        )}
        <Playback map={leaflet} liveLayer={layer} />
        <MapToolbar tool={tool} options={options} units={units} pointCount={points.length} onTool={selectTool} onOptions={changeOptions} onUndo={() => setPoints((all) => all.slice(0, -1))} onFinish={finish} />
        {tool === 'measure' && <MeasureTool map={leaflet} points={points} onClear={() => setPoints([])} />}
        <div className="absolute right-2 bottom-6 z-[1000] flex items-center gap-2 rounded border border-navy bg-panel/95 p-2 font-mono text-xs">
          <div>
            <div>{formatLatLng(cursor.lat, cursor.lng)}</div>
            <div>{cursor.mgrs}</div>
          </div>
          <button type="button" onClick={() => void copy(`${formatLatLng(cursor.lat, cursor.lng)} | ${cursor.mgrs}`)} aria-label="Kopiuj współrzędne" className="p-1">
            <Copy size={16} />
          </button>
          <span role="status" className="text-warning">{status}</span>
        </div>
      </div>
      {panelOpen && (
        <aside className="w-56 shrink-0 overflow-auto border-l border-navy bg-panel p-3 md:w-72">
          <div className="mb-3 flex gap-1 text-sm">
            {(['units', 'drawings'] as const).map((id) => (
              <button key={id} type="button" aria-pressed={tab === id} onClick={() => setTab(id)} className={`flex-1 rounded p-1 ${tab === id ? 'bg-navy' : 'text-slate-400'}`}>
                {id === 'units' ? 'Jednostki' : 'Rysunki'}
              </button>
            ))}
          </div>
          {tab === 'drawings' ? (
            <DrawingsPanel drawings={drawings} onChange={(d) => setDrawings((all) => all.map((x) => (x.id === d.id ? d : x)))} onDelete={(id) => setDrawings((all) => all.filter((x) => x.id !== id))} />
          ) : editing ? (
            <UnitForm key={editing.id} unit={editing} isNew={!units.some((u) => u.id === editing.id)} onSave={save} onDelete={remove} onCancel={() => setEditing(null)} />
          ) : (
            <UnitList units={units} onFocus={(u) => map.current?.setView([u.lat, u.lng], 13)} onEdit={setEditing} />
          )}
        </aside>
      )}
    </div>
  )
}
