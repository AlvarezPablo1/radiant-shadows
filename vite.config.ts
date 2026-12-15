import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { metadata, pages } from './server/seo.js'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'node:path'
import { defineConfig } from 'vite'

// Adelantar el módulo de la ruta solicitada mientras se descarga el JS compartido.
const entries: Record<string, string> = {
  '/': 'HomePage', '/contacto': 'HomePage', '/noticias': 'NewsPage',
  '/quienes-somos': 'AboutPage', '/logros': 'AchievementsPage', '/calendario': 'CalendarPage',
  '/equipo/staff': 'PeoplePage', '/equipo/creadores': 'PeoplePage',
}

// Páginas: la home pública (/), el creador de publicaciones del staff (/mediakit), el panel de contenido (/admin) y la agenda del staff (/agenda)
export default defineConfig({
  plugins: [
    react(), tailwindcss(),
    {
      name: 'radiant-public-pages',
      configResolved(config) {
        config.server.fs.deny.push('**/backups.local/**')
      },
      async writeBundle(options, bundle) {
        if (!options.dir || !bundle['index.html']) return
        const out = options.dir
        const template = await readFile(resolve(out, 'index.html'), 'utf8')
        function prepare(path: string) {
          const entry = Object.values(bundle).find(item => item.type === 'chunk' && item.isDynamicEntry && item.name === entries[path])
          if (!entry) return template
          const hint = '<link rel="modulepreload" crossorigin href="/' + entry.fileName + '">'
          return template.replace('</head>', hint + '\n  </head>')
        }
        await writeFile(resolve(out, 'article.html'), prepare('/noticias'))
        for (const page of pages) {
          const folder = resolve(out, page.path.slice(1))
          await mkdir(folder, { recursive: true })
          await writeFile(resolve(folder, 'index.html'), metadata(prepare(page.path), page))
        }
      },
    },
  ],
  build: {
    rollupOptions: {
      input: {
        home: resolve(import.meta.dirname, 'index.html'),
        mediakit: resolve(import.meta.dirname, 'mediakit/index.html'),
        admin: resolve(import.meta.dirname, 'admin/index.html'),
        agenda: resolve(import.meta.dirname, 'agenda/index.html'),
      },
    },
  },
})
