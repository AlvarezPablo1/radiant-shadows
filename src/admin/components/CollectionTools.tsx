import { useState } from 'react'
import { filterField, filterValue, type Revision } from '../lib/collection'
import type { Item } from '../lib/item'
import type { CollectionSchema } from '../schemas'
import { inputCls, smallBtn } from './styles'

interface Props {
  schema: CollectionSchema
  items: Item[]
  count: number
  query: string
  filter: string
  onQuery: (value: string) => void
  onFilter: (value: string) => void
  revisions: Revision[]
  onOpen: (revision: Revision) => void
  onRemove: (revision: Revision) => void
  saving: boolean
}

export function CollectionTools(p: Props) {
  const [tab, setTab] = useState<Revision['kind'] | null>(null)
  const field = filterField(p.schema)
  const def = p.schema.fields.find((f) => f.key === field)
  const options = [...new Set(p.items.map((item) => filterValue(item, field)).filter(Boolean))]
  const active = p.revisions.filter((r) => r.kind === tab)
  return (
    <div className="grid gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <input className={inputCls + ' flex-1 basis-48'} type="search" placeholder="Buscar en esta sección" aria-label="Buscar en esta sección"
          value={p.query} onChange={(e) => p.onQuery(e.target.value)} />
        {field && (
          <select aria-label={def?.label} className={inputCls + ' w-auto! max-w-full cursor-pointer appearance-auto!'}
            value={p.filter} onChange={(e) => p.onFilter(e.target.value)}>
            <option value="">{def?.label} · Todos</option>
            {options.map((value) => <option key={value} value={value}>{def?.options?.find((o) => o.value === value)?.label ?? value}</option>)}
          </select>
        )}
        {(p.query || p.filter) && <button className={smallBtn} onClick={() => { p.onQuery(''); p.onFilter('') }}>Limpiar</button>}
        <span role="status" className="text-xs text-muted">{p.count} de {p.items.length}</span>
      </div>
      {p.revisions.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {(['Borrador', 'Papelera', 'Historial'] as const).map((kind) => {
            const count = p.revisions.filter((r) => r.kind === kind).length
            return count > 0 && <button className={smallBtn + ' aria-pressed:bg-violet/30'} key={kind} aria-pressed={kind === tab}
              onClick={() => setTab(tab === kind ? null : kind)}>{kind === 'Borrador' ? 'Borradores' : kind} ({count})</button>
          })}
        </div>
      )}
      {active.length > 0 && (
        <section className="grid gap-3 rounded-xl border border-violet-hi/30 bg-night/70 p-4">
          <p className="text-xs text-muted">Solo en este navegador. Abrí una versión para revisarla antes de guardar.</p>
          {active.map((r) => (
            <div className="flex flex-wrap items-center gap-2" key={r.id}>
              <div className="min-w-0 flex-1 basis-36">
                <p className="truncate text-sm text-white">{p.schema.title(r.item) || 'Sin título'}</p>
                <p className="text-xs text-muted">{new Date(r.date).toLocaleString('es-AR')}</p>
              </div>
              <button className={smallBtn} disabled={p.saving} onClick={() => p.onOpen(r)}>Abrir</button>
              <button className={smallBtn} disabled={p.saving} onClick={() => {
                if (confirm('¿Quitar esta copia del navegador?')) p.onRemove(r)
              }}>Descartar</button>
            </div>
          ))}
        </section>
      )}
    </div>
  )
}
