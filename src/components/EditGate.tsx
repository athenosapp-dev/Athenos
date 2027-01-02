import { useEffect, useRef, useState, type ReactNode } from 'react'

// W trybie podglądu pola są nieaktywne; lista wyboru profilu działa zawsze
export default function EditGate({ children }: { children: ReactNode }) {
  const [editing, setEditing] = useState(false)
  const box = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const root = box.current!
    const apply = () =>
      root.querySelectorAll<HTMLElement>('input, textarea, select:not([aria-label="Profil"])').forEach((el) => {
        el.inert = !editing
        el.style.opacity = editing ? '' : '0.7'
      })
    apply()
    const observer = new MutationObserver(apply)
    observer.observe(root, { childList: true, subtree: true })
    return () => observer.disconnect()
  }, [editing])

  return (
    <div ref={box} className={editing ? '' : '[&_polygon]:pointer-events-none'}>
      <div className="sticky top-0 z-[1100] flex justify-end border-b border-navy bg-panel p-2">
        <button type="button" aria-pressed={editing} onClick={() => setEditing((e) => !e)} className={`rounded border border-navy px-4 py-2 text-sm ${editing ? 'bg-warning text-black' : ''}`}>
          {editing ? 'Zakończ edycję' : 'Edytuj'}
        </button>
      </div>
      {children}
    </div>
  )
}
