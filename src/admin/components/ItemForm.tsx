import { lazy, Suspense, useState, type SubmitEvent } from 'react'
import { Modal } from '../../shared/ui/Modal'
import { Kicker } from '../../shared/ui/Kicker'
import { getField, setField, type Item } from '../lib/item'
import type { CollectionSchema } from '../schemas'
import { Field } from './Field'
import { smallBtn } from './styles'
import { useUnsaved } from '../lib/useUnsaved'
import type { NewsItem } from '../../shared/content/news'

const NewsCard = lazy(() => import('../../home/components/news/NewsCard').then(({ NewsCard }) => ({ default: NewsCard })))

interface Props {
  saving: boolean
  error?: string
  schema: CollectionSchema
  /** el elemento a editar, o null si el modal está cerrado */
  item: Item | null
  isNew: boolean
  onSave: (item: Item) => void
  onDraft: (item: Item) => void
  onClose: () => void
}

/** Modal con el formulario de un elemento: los campos salen de la definición de la sección */
export function ItemForm({ item, ...props }: Props) {
  return item && <FormBody key={JSON.stringify(item)} initial={item} {...props} />
}

function FormBody({ schema, initial, isNew, onSave, onClose, onDraft, saving, error }: Omit<Props, 'item'> & { initial: Item }) {
  const [base] = useState<Item>(() => ({ ...schema.blank(), ...initial }))
  const [draft, setDraft] = useState(base)
  const [preview, setPreview] = useState(false)
  const dirty = JSON.stringify(draft) !== JSON.stringify(base)
  useUnsaved(dirty || saving)
  const close = () => {
    if (!dirty || confirm('¿Descartar los cambios sin guardar? Podés cancelar y guardarlos como borrador.')) onClose()
  }

  const visible = schema.fields.filter((f) => !f.showIf || f.showIf(draft))
  const hidden = schema.fields.filter((f) => !visible.includes(f))

  function submit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    const restoreMins: (() => void)[] = []
    for (const field of schema.fields) {
      if (field.type !== 'date') continue
      const current = getField(draft, field.key)
      const original = getField(initial, field.key)
      if (typeof current !== 'string' || current !== original) continue

      const input = form.querySelector<HTMLInputElement>(`#f-${field.key.replace('.', '-')}`)
      if (!input?.min || current >= input.min) continue
      const min = input.min
      input.min = current
      restoreMins.push(() => {
        input.min = min
      })
    }

    const valid = form.checkValidity()
    if (!valid) form.reportValidity()
    restoreMins.forEach((restore) => restore())
    // lo de los campos ocultos (p. ej. la fecha de cierre en una noticia de comunidad) no se guarda
    if (valid) onSave(hidden.reduce((it, f) => setField(it, f.key, undefined), draft))
  }

  return (
    <Modal saving={saving} error={error} open onClose={close} labelledBy="item-title" wide>
      <form onSubmit={submit} noValidate className="flex min-w-0 flex-col gap-4">
        <div>
          <Kicker>{schema.label}</Kicker>
          <h2 id="item-title" className="mt-1 font-display text-[36px] leading-none tracking-[0.03em] text-white">
            {isNew ? `AGREGAR ${schema.singular.replace(/^una? /, '').toUpperCase()}` : `EDITAR: ${schema.title(initial).toUpperCase()}`}
          </h2>
        </div>
        {schema.key === 'news' && (
          <div className="grid gap-3">
            <button type="button" className={smallBtn + ' justify-self-start'} aria-expanded={preview} onClick={() => setPreview(!preview)}>
              {preview ? 'Ocultar vista previa' : 'Vista previa'}
            </button>
            {preview && <div inert>
              <Suspense fallback={<p>Cargando…</p>}>
                <NewsCard item={{ title: 'Título', summary: '', ...draft } as NewsItem} variant={draft.featured ? 'hero' : 'card'} onContact={() => {}} />
              </Suspense>
            </div>}
          </div>
        )}
        {visible.map((f) => {
          const cutout = typeof f.cutout === 'function' ? f.cutout(draft) : f.cutout
          // con otra opción de recorte el campo se vuelve a montar (así arranca con quitar fondo prendido o apagado)
          return <Field key={f.key + String(cutout)} field={{ ...f, cutout }} value={getField(draft, f.key)} onChange={(v) => setDraft((d) => setField(d, f.key, v))} />
        })}
        <div className="sticky -bottom-7.5 -mx-8 mt-2 flex flex-wrap justify-end gap-2 border-t border-white/8 bg-night/90 px-8 py-4 backdrop-blur-md max-sm:-mx-5 max-sm:px-5">
          <button type="button" className={smallBtn + ' mr-auto'} onClick={() => onDraft(draft)} title="Solo en este navegador">Guardar borrador</button>
          <button type="button" onClick={close} className="cursor-pointer rounded-full px-5 py-2.5 font-display text-[18px] tracking-[0.1em] text-mist hover:text-white">
            CANCELAR
          </button>
          <button type="submit" className="cursor-pointer rounded-full bg-cta px-6 pt-2.5 pb-2 font-display text-[18px] tracking-[0.1em] text-white shadow-cta hover:brightness-112">
            GUARDAR
          </button>
        </div>
      </form>
    </Modal>
  )
}
