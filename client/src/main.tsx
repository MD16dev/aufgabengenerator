import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { parseRoute } from './hooks/useRoute'
import { applyThemeToDocument, resolveInitialTheme } from './utils/themeRegistry'
import { getHolidaySeasonInfo } from './utils/holidaySeason'

// Apply initial theme synchronously before first render to minimize flash
applyThemeToDocument(resolveInitialTheme(getHolidaySeasonInfo()))

// Parse the initial URL once, before the app mounts, so deep links /
// shared URLs boot directly into the correct virtual route.
const initialRoute = parseRoute()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App initialRoute={initialRoute} />
  </StrictMode>,
)
