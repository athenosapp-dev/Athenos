import { decryptText, encryptText } from './crypto'

export const VAULT = 'athenos-vault'

export const isLocked = () => localStorage.getItem(VAULT) !== null

export async function lock(password: string) {
  const keys = Object.keys(localStorage).filter((k) => k.startsWith('athenos_'))
  const data = keys.map((k) => [k, localStorage.getItem(k)!])
  // Najpierw zapis sejfu, dopiero potem usunięcie jawnych danych
  localStorage.setItem(VAULT, await encryptText(JSON.stringify(data), password))
  keys.forEach((k) => localStorage.removeItem(k))
}

export async function unlock(password: string) {
  const data: [string, string][] = JSON.parse(await decryptText(localStorage.getItem(VAULT)!, password))
  data.forEach(([k, v]) => localStorage.setItem(k, v))
  localStorage.removeItem(VAULT)
}
