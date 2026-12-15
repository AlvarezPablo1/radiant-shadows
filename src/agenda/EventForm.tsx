import { useState, type SubmitEvent } from 'react'
import { Field } from '../admin/components/Field'
import { getField, setField, type Item } from '../admin/lib/item'
import { Kicker } from '../shared/ui/Kicker'
import { Modal } from '../shared/ui/Modal'
import { AGENDA_FIELDS, type AgendaEvent } from './types'

interface Props {
  saving: boolean
  error?: string
  /** evento a editar o el borrador de uno nuevo; null = cerrado */
  event: AgendaEvent | null
  isNew: boolean
  onSave: (e: AgendaEvent) => void
  /** marcarlo como hecho (o volverlo a pendiente): no se borra nunca */
  onDone: (e: AgendaEvent, done: boolean) => void
  onClose: () => void
}

/** Modal para agregar o editar un evento de la agenda (con los mismos campos que el admin) */
export function EventForm({ event, saving, error, ...p }: Props) {
  return (
    <Modal saving={saving} error={error} open={!!event} onClose={p.onClose} labelledBy="agenda-form-title" wide>
      {event && <Body key={event.id} initial={event} {...p} />}
    </Modal>
  )
}

function Body({ initial, isNew, onSave, onDone, onClose }: Omit<Props, 'event' | 'saving' | 'error'> & { initial: AgendaEvent }) {
  const [draft, setDraft] = useState<Item>({ ...initial })

  function submit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault()
    if (e.currentTarget.checkValidity()) onSave(draft as unknown as AgendaEvent)
    else e.currentTarget.reportValidity()
  }

  return (
    <form onSubmit={submit} noValidate className="flex min-w-0 flex-col gap-4">
      <div>
        <Kicker>Agenda</Kicker>
        <h2 id="agenda-form-title" className="mt-1 font-display text-[36px] leading-none tracking-[0.03em] text-white">
          {isNew ? 'AGREGAR EVENTO' : initial.done ? 'EVENTO COMPLETADO' : 'EDITAR EVENTO'}
        </h2>
      </div>
      {AGENDA_FIELDS.map((f) => (
        <Field key={f.key} field={f} value={getField(draft, f.key)} onChange={(v) => setDraft((d) => setField(d, f.key, v))} />
      ))}
      <div className="sticky -bottom-7.5 -mx-8 mt-2 flex items-center gap-3 border-t border-white/8 bg-night/90 px-8 py-4 backdrop-blur-md max-sm:-mx-5 max-sm:px-5">
        {/* los eventos no se borran: se marcan como completados (y se pueden volver a pendiente) */}
        {!isNew &&
          (initial.done ? (
            <button type="button" onClick={() => onDone(initial, false)} className="mr-auto cursor-pointer rounded-full px-3 py-2 text-sm text-muted hover:text-white">
              Volver a pendiente
            </button>
          ) : (
            <button type="button" onClick={() => onDone(initial, true)} className="mr-auto cursor-pointer rounded-full border border-success/50 px-4 py-2 text-sm font-semibold text-success transition-colors hover:bg-success/15">
              ✓ Marcar como completado
            </button>
          ))}
        <span className={isNew ? 'ml-auto flex gap-3' : 'flex gap-3'}>
          <button type="button" onClick={onClose} className="cursor-pointer rounded-full px-5 py-2.5 font-display text-[18px] tracking-[0.1em] text-mist hover:text-white">
            CANCELAR
          </button>
          <button type="submit" className="cursor-pointer rounded-full bg-cta px-6 pt-2.5 pb-2 font-display text-[18px] tracking-[0.1em] text-white shadow-cta hover:brightness-112">
            GUARDAR
          </button>
        </span>
      </div>
    </form>
  )
}
