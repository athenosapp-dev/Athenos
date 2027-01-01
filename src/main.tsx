import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './install'
import { applyDemoStorage } from './store'
import './index.css'
import { ThemeModeProvider } from './ThemeModeContext'

applyDemoStorage()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeModeProvider>
      <App />
    </ThemeModeProvider>
  </StrictMode>,
)
