import { Analytics } from '@vercel/analytics/react'
import { SpeedInsights } from '@vercel/speed-insights/react'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { HomeApp } from './HomeApp'
import { ContentProvider } from './lib/content'
import './home.css'
import { initLang } from '../shared/i18n/lang'

// el idioma que eligió la persona la vez anterior (si no eligió, español)
initLang()

createRoot(document.getElementById('app')!).render(
  <StrictMode>
    <ContentProvider>
      <HomeApp />
    </ContentProvider>
    {/* Vercel Web Analytics y Speed Insights: visitas, cambios de sección y qué tan rápido carga
        (sólo cuentan en el sitio publicado, no en desarrollo) */}
    <Analytics />
    <SpeedInsights />
  </StrictMode>,
)
