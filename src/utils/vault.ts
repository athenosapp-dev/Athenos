import { decryptText, encryptText } from './crypto'

export const VAULT = 'athenos-vault'
const CARD = 'athenos-medcard'

// Tylko dane jenieckie (Konwencja genewska) i medyczne
export const CARD_FIELDS = { name: 'Imię i nazwisko', rank: 'Stopień', number: 'Numer służbowy', birth: 'Data urodzenia', blood: 'Grupa krwi', allergies: 'Alergie', medicines: 'Przyjmowane leki' }

export const isLocked = () => localStorage.getItem(VAULT) !== null

export async function lock(password: string, medicalPin = '') {
  const keys = Object.keys(localStorage).filter((k) => k.startsWith('athenos_'))
  const data = keys.map((k) => [k, localStorage.getItem(k)!])
  localStorage.removeItem(CARD)
  if (medicalPin) {
    const profile = JSON.parse(localStorage.getItem('athenos_profile_v1') ?? '{}')
    const card = Object.fromEntries(Object.keys(CARD_FIELDS).map((k) => [k, profile[k] ?? '']))
    localStorage.setItem(CARD, await encryptText(JSON.stringify(card), medicalPin))
  }
  // Najpierw zapis sejfu, dopiero potem usunięcie jawnych danych
  localStorage.setItem(VAULT, await encryptText(JSON.stringify(data), password))
  keys.forEach((k) => localStorage.removeItem(k))
}

export async function unlock(password: string) {
  const data: [string, string][] = JSON.parse(await decryptText(localStorage.getItem(VAULT)!, password))
  data.forEach(([k, v]) => localStorage.setItem(k, v))
  localStorage.removeItem(VAULT)
  localStorage.removeItem(CARD)
}

// PIN medyczny otwiera tylko kartę; reszta danych zostaje zaszyfrowana
export async function openCard(pin: string): Promise<Record<string, string>> {
  const envelope = localStorage.getItem(CARD)
  if (!envelope) throw new Error('Brak karty medycznej')
  return JSON.parse(await decryptText(envelope, pin))
}
