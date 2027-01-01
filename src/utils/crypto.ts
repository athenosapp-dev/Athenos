const ITERATIONS = 600_000

const toBase64 = (bytes: Uint8Array) => {
  let text = ''
  bytes.forEach((b) => (text += String.fromCharCode(b)))
  return btoa(text)
}
const fromBase64 = (text: string) => Uint8Array.from(atob(text), (c) => c.charCodeAt(0))

async function deriveKey(password: string, salt: Uint8Array<ArrayBuffer>) {
  const material = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveKey'])
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', hash: 'SHA-256', salt, iterations: ITERATIONS },
    material,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt'],
  )
}

export async function encryptText(text: string, password: string) {
  const salt = crypto.getRandomValues(new Uint8Array(16))
  const iv = crypto.getRandomValues(new Uint8Array(12))
  const key = await deriveKey(password, salt)
  const data = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, new TextEncoder().encode(text))
  return JSON.stringify({ app: 'ATHENOS', encrypted: 1, salt: toBase64(salt), iv: toBase64(iv), data: toBase64(new Uint8Array(data)) })
}

export function isEncrypted(text: string) {
  try {
    return JSON.parse(text)?.encrypted === 1
  } catch {
    return false
  }
}

export async function decryptText(envelope: string, password: string) {
  const { salt, iv, data } = JSON.parse(envelope)
  const key = await deriveKey(password, fromBase64(salt))
  try {
    return new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: fromBase64(iv) }, key, fromBase64(data)))
  } catch {
    throw new Error('Błędne hasło lub uszkodzony plik')
  }
}
