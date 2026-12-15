import { useState } from 'react'
import { useContent } from '../../home/lib/useContent'
import { SCHEMAS } from '../schemas'
import type { Item } from '../lib/item'
import { inputCls, smallBtn } from './styles'

/** Sólo usa las referencias actuales del panel. Elegir una imagen no vuelve a subirla. */
export function ImageLibrary({ onPick }: { onPick: (src: string) => void }) {
  const content = useContent()
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  if (!open) return <button type="button" className={smallBtn} onClick={() => setOpen(true)}>Usar imagen existente</button>

  const images = new Map<string, string>()
  for (const schema of SCHEMAS) {
    const fields = schema.fields.filter((f) => f.type === 'image')
    for (const item of content[schema.key] as unknown as Item[]) {
      for (const field of fields) {
        const src = item[field.key]
        const label = schema.label + ' · ' + schema.title(item) + ' · ' + field.label
        if (typeof src === 'string' && src && label.toLowerCase().includes(query.trim().toLowerCase())) images.set(src, label)
      }
    }
  }
  return (
    <div className="grid w-full min-w-0 gap-2 rounded-xl border border-violet-hi/30 p-3">
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm">Imágenes en uso ({images.size})</span>
        <button type="button" className={smallBtn} onClick={() => setOpen(false)}>Cerrar</button>
      </div>
      <input type="search" aria-label="Buscar imágenes" placeholder="Buscar por título o sección" className={inputCls}
        value={query} onChange={(e) => setQuery(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') e.preventDefault() }} />
      <div className="grid max-h-60 grid-cols-2 gap-2 overflow-y-auto md:grid-cols-3">
        {[...images].map(([src, label]) => (
          <button key={src} type="button" title={label} onClick={() => { onPick(src); setOpen(false) }}
            className="min-w-0 cursor-pointer rounded-lg border border-violet-hi/30 p-1 hover:border-lilac">
            <img src={src} loading="lazy" alt="" className="h-16 w-full object-contain" />
            <span className="line-clamp-2 text-xs">{label}</span>
          </button>
        ))}
      </div>
    </div>
  )
}
