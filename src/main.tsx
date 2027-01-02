import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import LockForm from './features/lock/LockForm'
import './install'
import { applyDemoStorage } from './store'
import './index.css'
import { ThemeModeProvider } from './ThemeModeContext'
import { isLocked, VAULT } from './utils/vault'

const locked = isLocked()
if (!locked) applyDemoStorage()

// Blokada w jednej karcie przeładowuje pozostałe
window.addEventListener('storage', (e) => e.key === VAULT && location.reload())

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {locked ? (
      <LockForm locked />
    ) : (
      <ThemeModeProvider>
        <App />
      </ThemeModeProvider>
    )}
  </StrictMode>,
)
