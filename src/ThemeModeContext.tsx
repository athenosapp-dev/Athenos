import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'

const ThemeModeContext = createContext({ redLight: false, toggle: () => {} })

export const useThemeMode = () => useContext(ThemeModeContext)

function readStored() {
  try {
    return localStorage.getItem('athenos_redlight_v1') === '1'
  } catch {
    return false
  }
}

export function ThemeModeProvider({ children }: { children: ReactNode }) {
  const [redLight, setRedLight] = useState(readStored)

  useEffect(() => {
    document.documentElement.classList.toggle('redlight', redLight)
    try {
      localStorage.setItem('athenos_redlight_v1', redLight ? '1' : '0')
    } catch {
      // Tryb działa dalej, tylko nie zostanie zapamiętany
    }
  }, [redLight])

  return <ThemeModeContext.Provider value={{ redLight, toggle: () => setRedLight((v) => !v) }}>{children}</ThemeModeContext.Provider>
}
