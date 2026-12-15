import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './mediakit.css'
import { Workspace } from './projects/Workspace'
import { initial, remember, start } from './projects/store'
import { UIProvider } from './components/ui.tsx'
import { prepareStorage } from './projects/cleanup'
import { initFonts } from './lib/fonts.ts'

// Konva mide los textos al dibujar: las fuentes tienen que estar listas antes
Promise.all([initFonts(), prepareStorage().then(start).catch(initial)]).then(([, project]) => {
  remember(project.id)
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <UIProvider>
        <Workspace initial={project} />
      </UIProvider>
    </StrictMode>,
  )
})
