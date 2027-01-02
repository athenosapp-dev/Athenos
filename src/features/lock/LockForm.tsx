import { useState } from 'react'
import { CARD_FIELDS, lock, openCard, unlock } from '../../utils/vault'

export default function LockForm({ locked }: { locked: boolean }) {
  const [password, setPassword] = useState('')
  const [repeat, setRepeat] = useState('')
  const [pin, setPin] = useState('')
  const [card, setCard] = useState<Record<string, string> | null>(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async () => {
    if (busy) return
    if (!locked && password.length < 8) return setError('Hasło musi mieć co najmniej 8 znaków')
    if (!locked && password !== repeat) return setError('Hasła się różnią')
    if (!locked && pin && (pin.length < 4 || pin === password)) return setError('PIN medyczny: co najmniej 4 znaki, inny niż hasło')
    setBusy(true)
    setError('')
    try {
      if (!locked) await lock(password, pin)
      else {
        try {
          await unlock(password)
        } catch (wrong) {
          const opened = await openCard(password).catch(() => {
            throw wrong
          })
          setCard(opened)
          setPassword('')
          setBusy(false)
          return
        }
      }
      location.reload()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Operacja nieudana')
      setBusy(false)
    }
  }

  const field = (label: string, value: string, set: (v: string) => void) => (
    <input type="password" aria-label={label} placeholder={label} value={value} onChange={(e) => set(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && void submit()} className="w-full rounded border border-navy bg-transparent px-3 py-2" />
  )

  if (card)
    return (
      <section className="mx-auto max-w-sm space-y-2 p-4">
        <h2 className="text-lg font-semibold">Karta medyczna</h2>
        {Object.entries(CARD_FIELDS).map(([key, label]) => (
          <p key={key} className="break-words">
            <span className="block text-xs opacity-70">{label}</span>
            {card[key] || 'nie podano'}
          </p>
        ))}
        <button type="button" onClick={() => setCard(null)} className="rounded border border-navy px-4 py-2">Zamknij</button>
      </section>
    )

  return (
    <section className="mx-auto max-w-sm space-y-3 p-4">
      <h2 className="text-lg font-semibold">{locked ? 'ATHENOS zablokowany' : 'Blokada i szyfrowanie'}</h2>
      {!locked && <p className="text-sm">Dane są zaszyfrowane tylko po kliknięciu „Zablokuj”. Zapomnianego hasła nie da się odzyskać, więc najpierw zrób backup. PIN medyczny (opcjonalny) pokaże na ekranie blokady tylko dane jenieckie i medyczne z profilu. Krótki PIN łatwo złamać.</p>}
      {field(locked ? 'Hasło lub PIN' : 'Hasło', password, setPassword)}
      {!locked && field('Powtórz hasło', repeat, setRepeat)}
      {!locked && field('PIN medyczny (opcjonalnie)', pin, setPin)}
      <button type="button" disabled={busy} onClick={() => void submit()} className="rounded border border-navy px-4 py-2 disabled:opacity-50">
        {locked ? 'Odblokuj' : 'Zablokuj'}
      </button>
      <p role="alert" className="text-warning">{error}</p>
    </section>
  )
}
