import { useEffect, useState } from 'react'

export function useLocalStorage<T>(key: string, initial: T, isValid: (value: unknown) => value is T) {
  const read = (fallback: T) => {
    try {
      const stored: unknown = JSON.parse(localStorage.getItem(key) ?? 'null')
      return isValid(stored) ? stored : fallback
    } catch {
      return fallback
    }
  }
  const [value, setValue] = useState<T>(() => read(initial))

  // Pozwala innym częściom aplikacji (np. symulacji demo) odświeżyć dane bez przeładowania
  useEffect(() => {
    const refresh = () => setValue(read)
    window.addEventListener('athenos:refresh', refresh)
    return () => window.removeEventListener('athenos:refresh', refresh)
  }, [key])

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value))
    } catch (error) {
      console.error('Nie udało się zapisać danych', error)
    }
  }, [key, value])

  return [value, setValue] as const
}
