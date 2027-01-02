import { useState } from 'react'
import { lock, unlock } from '../../utils/vault'

export default function LockForm({ locked }: { locked: boolean }) {
  const [password, setPassword] = useState('')
  const [repeat, setRepeat] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async () => {
    if (busy) return
    if (!locked && password.length < 8) return setError('Hasło musi mieć co najmniej 8 znaków')
    if (!locked && password !== repeat) return setError('Hasła się różnią')
    setBusy(true)
    try {
      await (locked ? unlock : lock)(password)
      location.reload()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Operacja nieudana')
      setBusy(false)
    }
  }

  const field = (label: string, value: string, set: (v: string) => void) => (
    <input type="password" aria-label={label} placeholder={label} value={value} onChange={(e) => set(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && void submit()} className="w-full rounded border border-navy bg-transparent px-3 py-2" />
  )

  return (
    <section className="mx-auto max-w-sm space-y-3 p-4">
      <h2 className="text-lg font-semibold">{locked ? 'ATHENOS zablokowany' : 'Blokada i szyfrowanie'}</h2>
      {!locked && <p className="text-sm">Dane są zaszyfrowane tylko po kliknięciu „Zablokuj”. Zapomnianego hasła nie da się odzyskać, więc najpierw zrób backup. Zamknij inne karty z aplikacją.</p>}
      {field('Hasło', password, setPassword)}
      {!locked && field('Powtórz hasło', repeat, setRepeat)}
      <button type="button" disabled={busy} onClick={() => void submit()} className="rounded border border-navy px-4 py-2 disabled:opacity-50">
        {locked ? 'Odblokuj' : 'Zablokuj'}
      </button>
      <p role="alert" className="text-warning">{error}</p>
    </section>
  )
}
