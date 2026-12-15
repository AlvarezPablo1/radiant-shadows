import { DndContext, KeyboardSensor, PointerSensor, closestCenter, useSensor, useSensors, type DragEndEvent } from '@dnd-kit/core'
import { SortableContext, arrayMove, sortableKeyboardCoordinates, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { useEffect, useState } from 'react'
import { ActionButton } from '../../shared/ui/ActionButton'
import { cx } from '../../shared/lib/cx'
import { saveCollection } from '../lib/api'
import type { Item } from '../lib/item'
import type { CollectionSchema } from '../schemas'
import { duplicate, matchingRows, readRevisions, revision, revisionIndex, storeRevisions, type Revision } from '../lib/collection'
import { CollectionTools } from './CollectionTools'
import { ItemForm } from './ItemForm'
import { ItemRow } from './ItemRow'

interface Props {
  schema: CollectionSchema
  version: string
  items: Item[]
  /** se llama con la lista nueva después de guardarla */
  onSaved: (items: Item[], version: string) => void
}

type Status = { kind: 'idle' | 'saving' | 'ok' | 'error'; text?: string }

/** id estable de cada fila (sale del contenido, no de la posición, así no cambia al arrastrar) */
function rowIds(items: Item[]) {
  const seen = new Map<string, number>()
  return items.map((it) => {
    const base = JSON.stringify(it)
    const n = (seen.get(base) ?? 0) + 1
    seen.set(base, n)
    return `${base}#${n}`
  })
}

/** Lista de una sección: agregar, editar (tocando la fila), borrar y reordenar arrastrando. Cada cambio se guarda al momento. */
export function CollectionEditor({ schema, items, version, onSaved }: Props) {
  const [editing, setEditing] = useState<{ item: Item; index: number | null; revision?: Revision } | null>(null)
  const [status, setStatus] = useState<Status>({ kind: 'idle' })
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('')
  const [revisions, setRevisions] = useState(() => readRevisions(schema.key))
  const rows = matchingRows(schema, items, query, filter)
  const filtered = !!(query || filter)
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 4 } }), useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }))
  const ids = rowIds(items)
  const saving = status.kind === 'saving'

  // el aviso de "guardado" se va solo; los errores quedan hasta la próxima acción
  useEffect(() => {
    if (status.kind !== 'ok') return
    const t = setTimeout(() => setStatus({ kind: 'idle' }), 2500)
    return () => clearTimeout(t)
  }, [status])

  function saveLocal(add?: Omit<Revision, 'id' | 'date'>, remove?: Revision) {
    const remaining = readRevisions(schema.key).filter((r) => r.id !== remove?.id)
    if (add) remaining.unshift(revision(add))
    try {
      setRevisions(storeRevisions(schema.key, remaining))
      return true
    } catch {
      setStatus({ kind: 'error', text: 'No se pudo actualizar la copia local. Revisá el espacio del navegador.' })
      return false
    }
  }

  function saveDraft(item: Item) {
    if (!editing) return
    const original = editing.index === null ? undefined : items[editing.index]
    const old = editing.revision
    if (saveLocal({ kind: 'Borrador', item, original }, old?.kind === 'Borrador' ? old : undefined)) {
      setEditing(null)
      setStatus({ kind: 'ok', text: 'Borrador guardado en este navegador' })
    }
  }

  function openRevision(r: Revision) {
    const index = revisionIndex(items, r.original)
    let item = r.item
    if (index === null && (r.original || (item.id && items.some((it) => it.id === item.id)))) {
      if (!confirm('El original cambió o ya no está. ¿Abrir como copia nueva?')) return
      item = duplicate(schema, item)
    }
    setStatus({ kind: 'idle' })
    setEditing({ item, index, revision: r })
  }

  async function commit(next: Item[], done: string, record?: Omit<Revision, 'id' | 'date'>) {
    if (saving) return
    setStatus({ kind: 'saving' })
    try {
      const savedVersion = await saveCollection(schema.key, next, version)
      onSaved(next, savedVersion)
      setEditing(null)
      setQuery('')
      setFilter('')
      const remove = editing?.revision
      if (record || remove) {
        if (!saveLocal(record, remove?.kind === 'Historial' ? undefined : remove)) return
      }
      setStatus({ kind: 'ok', text: done })
    } catch (e) {
      setStatus({ kind: 'error', text: (e as Error).message })
    }
  }

  const save = (item: Item) => {
    const index = editing?.index ?? null
    const next = schema.arrange ? schema.arrange(items, item, index) : index === null ? [...items, item] : items.map((it, i) => (i === index ? item : it))
    commit(next, index === null ? 'Agregado' : 'Cambios guardados',
      index === null ? undefined : { kind: 'Historial', item: items[index], original: item })
  }
  const onDragEnd = ({ active, over }: DragEndEvent) => {
    if (filtered || saving || !over || active.id === over.id) return
    commit(arrayMove(items, ids.indexOf(String(active.id)), ids.indexOf(String(over.id))), 'Orden guardado')
  }
  const edit = (item: Item, index: number | null) => {
    setStatus({ kind: 'idle' })
    setEditing({ item, index })
  }
  const add = () => edit(schema.blank(), null)

  return (
    <section aria-labelledby="section-title" className="flex flex-col gap-5 pb-24 md:pb-0">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <h1 id="section-title" className="font-brand-title text-[clamp(22px,2.8vw,35px)] text-white max-md:hidden">
            {schema.label.toUpperCase()}
          </h1>
          <p className="mt-2 max-w-150 text-[14px] text-body max-md:mt-0">{schema.description}</p>
        </div>
        <ActionButton disabled={saving} onClick={add} className="max-md:hidden">
          AGREGAR
        </ActionButton>
      </header>

      <CollectionTools schema={schema} items={items} count={rows.length} query={query} filter={filter}
        onQuery={setQuery} onFilter={setFilter} revisions={revisions} onOpen={openRevision}
        onRemove={(r) => saveLocal(undefined, r)} saving={saving} />
      {filtered && <p className="text-xs text-muted">Limpiá los filtros para reordenar la lista.</p>}
      {!filtered && items.length > 1 && <p className="-mt-2 text-xs text-muted">Arrastrá desde ⠿ para cambiar el orden. Tocá una fila para editarla.</p>}

      {items.length > 0 && !rows.length ? (
        <p className="py-8 text-center text-muted">No hay resultados para esta búsqueda.</p>
      ) : items.length === 0 ? (
        <p className="rounded-3xl border border-dashed border-violet-hi/30 px-6 py-12 text-center text-muted">Todavía no hay nada cargado. Tocá "Agregar" para sumar {schema.singular}.</p>
      ) : (
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
          <SortableContext items={rows.map((i) => ids[i])} strategy={verticalListSortingStrategy}>
            <ul className="flex flex-col gap-2.5">
              {rows.map((i) => (
                <ItemRow
                  key={ids[i]}
                  id={ids[i]}
                  item={items[i]}
                  schema={schema}
                  disabled={saving}
                  filtered={filtered}
                  onEdit={() => edit(items[i], i)}
                  onDuplicate={() => edit(duplicate(schema, items[i]), null)}
                  onDelete={() => commit(items.filter((_, j) => j !== i), 'Borrado', { kind: 'Papelera', item: items[i] })}
                />
              ))}
            </ul>
          </SortableContext>
        </DndContext>
      )}

      {/* aviso de guardado: abajo, flotante */}
      {!editing && status.kind !== 'idle' && (
        <p
          role="status"
          className={cx(
            'fixed bottom-6 left-1/2 z-30 -translate-x-1/2 rounded-full border px-5 py-2.5 max-w-[90vw] text-center text-sm shadow-[0_10px_30px_rgb(0_0_0/0.5)] backdrop-blur-md max-md:bottom-24',
            status.kind === 'error' ? 'border-danger/50 bg-night/90 text-danger' : status.kind === 'ok' ? 'border-success/40 bg-night/90 text-success' : 'border-violet-hi/40 bg-night/90 text-mist',
          )}
        >
          {status.kind === 'saving' ? 'Guardando…' : status.kind === 'ok' ? `✓ ${status.text}` : status.text}
        </p>
      )}

      {/* celular: botón flotante para agregar */}
      <button
        type="button"
        disabled={saving}
        onClick={add}
        aria-label={`Agregar ${schema.singular}`}
        className="fixed right-5 bottom-[calc(20px+env(safe-area-inset-bottom,0px))] z-20 hidden size-15 cursor-pointer place-items-center rounded-full bg-cta text-white shadow-cta max-md:grid"
      >
        <svg viewBox="0 0 24 24" aria-hidden="true" className="size-7 fill-none stroke-current stroke-[2.5]">
          <path d="M12 5v14M5 12h14" strokeLinecap="round" />
        </svg>
      </button>

      <ItemForm
        saving={saving}
        error={status.kind === 'error' ? status.text : undefined}
        schema={schema}
        item={editing?.item ?? null}
        isNew={editing?.index == null}
        onSave={save}
        onDraft={saveDraft}
        onClose={() => setEditing(null)}
      />
    </section>
  )
}
