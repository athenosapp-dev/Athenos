// Demo i Live mają osobne dane: w trybie demo klucze dostają przedrostek z rolą
export const ROLES = {
  soldier: { label: 'Żołnierz', level: 1, info: 'Widzi swoją drużynę i najbliższe otoczenie' },
  squad: { label: 'Dowódca drużyny', level: 2, info: 'Meldunki, okopy i stan drużyny' },
  platoon: { label: 'Dowódca plutonu', level: 3, info: 'Operacje i logistyka plutonu' },
  company: { label: 'Dowódca kompanii', level: 4, info: 'Cała kompania i dane' },
  staff: { label: 'Szef sztabu', level: 5, info: 'Widzi wszystko' },
} as const

export type Role = keyof typeof ROLES
export type Session = { mode: 'live' } | { mode: 'demo'; role: Role }

const SESSION = 'athenos_session'
const REMEMBER = 'athenos_remember_v1'

export function getSession(): Session | null {
  try {
    const value = JSON.parse(sessionStorage.getItem(SESSION) ?? 'null')
    if (value?.mode === 'live') return { mode: 'live' }
    if (value?.mode === 'demo' && value.role in ROLES) return { mode: 'demo', role: value.role }
    // Po wybraniu Live ekran startowy jest pomijany
    if (localStorage.getItem(REMEMBER) === 'live') return { mode: 'live' }
  } catch {
    // brak sesji: pokaż ekran startowy
  }
  return null
}

export const setSession = (session: Session) => {
  sessionStorage.setItem(SESSION, JSON.stringify(session))
  if (session.mode === 'live') localStorage.setItem(REMEMBER, 'live')
  else localStorage.removeItem(REMEMBER)
}

export function endSession() {
  if (getSession()?.mode === 'live') localStorage.removeItem(REMEMBER)
  sessionStorage.removeItem(SESSION)
  sessionStorage.removeItem('athenos_resupply_prefill')
  history.replaceState(null, '', location.pathname)
  location.reload()
}

const GLOBAL = ['athenos_redlight_v1', 'athenos_side_v1']

// W trybie demo podmieniamy localStorage, żeby reszta aplikacji nie dotykała danych Live
export function applyDemoStorage() {
  const session = getSession()
  if (session?.mode !== 'demo') return
  const real = window.localStorage
  const prefix = `demo:${session.role}:`
  const full = (key: string) => (GLOBAL.includes(key) ? key : prefix + key)
  const methods = {
    getItem: (key: string) => real.getItem(full(key)),
    setItem: (key: string, value: string) => real.setItem(full(key), value),
    removeItem: (key: string) => real.removeItem(full(key)),
  }
  const keys = () => Object.keys(real).filter((k) => k.startsWith(prefix)).map((k) => k.slice(prefix.length))
  Object.defineProperty(window, 'localStorage', {
    configurable: true,
    value: new Proxy(methods, {
      ownKeys: (target) => [...Reflect.ownKeys(target), ...keys()],
      getOwnPropertyDescriptor: (target, key) =>
        Reflect.getOwnPropertyDescriptor(target, key) ?? { enumerable: true, configurable: true },
    }),
  })
}
