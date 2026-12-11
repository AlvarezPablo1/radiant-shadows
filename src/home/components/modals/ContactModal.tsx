import { useState, type ReactNode, type SubmitEvent } from 'react'
import { CONTACT_SUBJECTS } from '../../data/contact'
import { cx } from '../../../shared/lib/cx'
import { Kicker } from '../../../shared/ui/Kicker'
import { Modal } from '../../../shared/ui/Modal'
import { Select } from '../../../shared/ui/Select'
import { tr } from '../../../shared/i18n/tr'

interface Props {
  open: boolean
  onClose: () => void
  /** abre la política de privacidad (encima del formulario) */
  onPrivacy: () => void
}

type Status = { text: string; kind: 'ok' | 'error' | '' }
const EMPTY: Status = { text: '', kind: '' }

/** Formulario de contacto en un modal: nombre, mail, motivo y mensaje */
export function ContactModal({ open, onClose, onPrivacy }: Props) {
  const [status, setStatus] = useState<Status>(EMPTY)
  const [sending, setSending] = useState(false)
  // después del primer intento de envío se marcan en rojo los campos que faltan
  const [checked, setChecked] = useState(false)
  const [subject, setSubject] = useState('')
  // el botón de enviar se habilita al aceptar la política (tildando la casilla o abriéndola desde el link)
  const [consent, setConsent] = useState(false)

  // al cerrar se limpia el aviso, así la próxima vez arranca sin mensajes viejos
  const close = () => {
    setStatus(EMPTY)
    onClose()
  }

  async function submit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    if (!form.checkValidity()) {
      setChecked(true)
      const bad = form.querySelector<HTMLInputElement>(':invalid')
      bad?.focus()
      const text = bad?.type === 'email' && bad.value ? tr('Revisá el mail, parece que le falta algo.') : tr('Completá los campos marcados.')
      setStatus({ text, kind: 'error' })
      return
    }
    setSending(true)
    setStatus(EMPTY)
    try {
      const res = await fetch('/api/contacto', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
      })
      if (!res.ok) throw new Error(String(res.status))
      form.reset()
      setSubject('')
      setConsent(false)
      setChecked(false)
      setStatus({ text: tr('¡Gracias! Recibimos tu mensaje y te vamos a responder pronto.'), kind: 'ok' })
    } catch {
      setStatus({ text: tr('No pudimos enviar el mensaje. Probá de nuevo en un rato.'), kind: 'error' })
    } finally {
      setSending(false)
    }
  }

  const input = cx(
    'w-full rounded-[10px] border border-violet-hi/28 bg-night/60 px-3.5 py-3 text-base text-fg outline-none transition-[border-color,box-shadow] duration-150',
    'focus:border-violet-hi focus:shadow-[0_0_0_3px_rgb(142_68_255/0.25)]',
    checked && 'invalid:border-[#ff6b8a]',
  )

  return (
    <Modal open={open} onClose={close} labelledBy="contact-title">
      <form noValidate onSubmit={submit} aria-label={tr('Formulario de contacto')} className="flex flex-col gap-3.5">
        <Kicker>{tr('Hablemos')}</Kicker>
        <p className="-mt-1 mb-1.5 text-[15px] text-muted">{tr('Dejanos tus datos y te respondemos por mail.')}</p>

        <Field label={tr('Nombre')}>
          <input name="name" autoComplete="name" required maxLength={80} className={input} />
        </Field>
        <Field label={tr('Mail')}>
          <input name="email" type="email" autoComplete="email" required maxLength={120} className={input} />
        </Field>
        <Field label={tr('Motivo')}>
          <Select
            name="subject"
            required
            invalid={checked}
            value={subject}
            onChange={setSubject}
            placeholder={tr('Elegí por qué nos escribís')}
            options={CONTACT_SUBJECTS.map((o) => ({ value: o, label: tr(o) }))}
          />
        </Field>
        <Field label={tr('Mensaje')} hint={tr('(opcional)')}>
          <textarea name="message" rows={4} maxLength={2000} placeholder={tr('Contanos un poco más')} className={cx(input, 'h-24 resize-none')} />
        </Field>
        {/* consentimiento para usar los datos (Ley 25.326): obligatorio */}
        <label className="mt-0.5 flex cursor-pointer items-start gap-2.5 text-[13.5px] leading-snug text-mist">
          <input
            name="consent"
            checked={consent}
            onChange={(e) => setConsent(e.target.checked)}
            type="checkbox"
            value="si"
            required
            className="mt-0.5 size-4.5 shrink-0 cursor-pointer accent-violet-hi"
          />
          <span>
            {tr('Leí y acepto la')}{' '}
            <button
              type="button"
              onClick={() => {
                setConsent(true)
                onPrivacy()
              }}
              className="cursor-pointer font-semibold text-lilac underline underline-offset-2 hover:text-white"
            >
              {tr('política de privacidad')}
            </button>
            {tr(', y que usen mis datos para responder mi consulta.')}
          </span>
        </label>
        {/* trampa para bots: las personas no lo ven */}
        <input name="_rs_contact_check" tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute left-[-9999px] size-px opacity-0" />

        <p role="status" className={cx('min-h-[1.3em] text-sm', status.kind === 'ok' ? 'text-success' : status.kind === 'error' ? 'text-danger' : 'text-muted')}>
          {status.text}
        </p>
        <button
          type="submit"
          disabled={sending || !consent}
          aria-busy={sending}
          title={consent ? undefined : tr('Aceptá la política de privacidad para enviar')}
          className="mt-0.5 cursor-pointer rounded-full bg-cta pt-3.5 pb-2.75 font-display text-2xl tracking-[0.08em] text-white shadow-[0_8px_26px_rgb(122_40_226/0.45)] transition-[filter,translate] duration-150 not-disabled:hover:-translate-y-px not-disabled:hover:brightness-112 disabled:cursor-not-allowed disabled:opacity-45 aria-busy:cursor-wait"
        >
          {tr(sending ? 'Enviando…' : 'Enviar')}
        </button>
      </form>
    </Modal>
  )
}

function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-[13px] font-semibold tracking-[0.04em] text-mist">
        {label} {hint && <em className="font-normal text-muted not-italic">{hint}</em>}
      </span>
      {children}
    </label>
  )
}
