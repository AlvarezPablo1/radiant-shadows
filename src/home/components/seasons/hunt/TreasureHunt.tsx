import { useEffect, useState } from 'react'
import { useFound, useHuntDone, useTotal } from './huntStore'
import { HUNT } from './season'
import { Coupon } from './Coupon'
import { tr } from '../../../../shared/i18n/tr'
import { getLang } from '../../../../shared/i18n/lang'

const seenKey = (k: string) => `rs-juego-${k}`

function seenIntro(k: string) {
  try {
    return localStorage.getItem(seenKey(k)) === '1'
  } catch {
    return true
  }
}

const card = 'fixed bottom-5 left-5 z-30 flex max-w-90 animate-pop-in items-center gap-4 rounded-2xl border border-violet-hi/35 bg-night/92 p-4 pr-5 shadow-[0_18px_50px_-12px_rgb(0_0_0/0.8)] backdrop-blur-md max-md:inset-x-4 max-md:bottom-4 max-md:max-w-none'
const close = 'absolute top-2 right-2.5 cursor-pointer text-lg leading-none text-muted transition-colors hover:text-white'

/**
 * Búsqueda de la época en el inicio (huevitos en Pascuas, regalitos en Navidad, calabacitas en Halloween):
 * la primera vez de cada época avisa del juego, al encontrar uno muestra el contador un ratito y al juntar todos, el festejo
 * con el cupón. El progreso queda guardado: completada, sólo queda un botoncito para volver a ver el cupón.
 */
export function TreasureHunt() {
  const found = useFound().size
  const total = useTotal()
  const done = useHuntDone()
  const [intro, setIntro] = useState(false)
  // lo encontrado en visitas anteriores no muestra el contador al entrar
  const [dismissed, setDismissed] = useState(found)
  const [reopened, setReopened] = useState(false)
  const count = found > dismissed

  // el aviso aparece una sola vez por época (se recuerda que ya se vio), un momento después de entrar
  useEffect(() => {
    if (!HUNT || found > 0 || done || total === 0 || seenIntro(HUNT.key)) return
    const t = setTimeout(() => setIntro(true), 2200)
    return () => clearTimeout(t)
  }, [total, found, done])

  // cada uno que se encuentra muestra el contador unos segundos (el último deja el festejo hasta cerrarlo)
  useEffect(() => {
    if (!count || found >= total) return
    const timer = window.setTimeout(() => setDismissed(found), 3200)
    return () => clearTimeout(timer)
  }, [count, found, total])

  if (!HUNT || total === 0) return null
  const h = HUNT
  const [los, todos] = h.feminine ? ['las', 'todas'] : ['los', 'todos']
  const en = getLang() === 'en'

  const closeIntro = () => {
    setIntro(false)
    try {
      localStorage.setItem(seenKey(h.key), '1')
    } catch {
      /* sin almacenamiento, el aviso vuelve a salir la próxima vez */
    }
  }

  const closePrize = () => {
    setDismissed(found)
    setReopened(false)
  }

  if ((count && found >= total) || reopened)
    return (
      <div role="status" className={card}>
        {h.icon}
        <div>
          <p className="font-display text-[20px] leading-none tracking-[0.06em] text-white">{en ? `YOU FOUND ALL ${total}!` : `¡ENCONTRASTE ${los.toUpperCase()} ${total}!`}</p>
          <p className="mt-1.5 text-sm leading-snug text-body">
            {en ? `You collected all the ${tr(h.things)}.` : `Juntaste ${todos} ${los} ${h.things}.`}
          </p>
          <Coupon en={en} />
        </div>
        <button type="button" onClick={closePrize} aria-label={tr('Cerrar')} className={close}>
          ×
        </button>
      </div>
    )

  if (done)
    return (
      <button
        type="button"
        onClick={() => setReopened(true)}
        aria-label={en ? 'See your ExitLag coupon' : 'Ver tu cupón de ExitLag'}
        title={en ? 'Your coupon' : 'Tu cupón'}
        className="fixed right-5 bottom-24 z-30 grid size-12 animate-pop-in cursor-pointer place-items-center rounded-full border border-violet-hi/35 bg-night/92 shadow-[0_12px_30px_-10px_rgb(0_0_0/0.8)] backdrop-blur-md transition-transform hover:scale-110 max-md:right-4 max-md:bottom-4"
      >
        {h.item(0, 'w-6')}
      </button>
    )

  if (count)
    return (
      <div role="status" className={card}>
        {h.item(found, 'w-6 shrink-0')}
        <p className="text-[15px] text-white">
          {en ? 'You found' : 'Encontraste'} <b>{found}</b> {en ? 'of' : 'de'} {total} {tr(h.short)}
        </p>
      </div>
    )

  if (intro && !found)
    return (
      <div role="dialog" aria-label={en ? `Hunt for ${tr(h.things)}` : `Búsqueda de ${h.things}`} className={card}>
        {h.icon}
        <div>
          <p className="font-display text-[20px] leading-none tracking-[0.06em] text-white">{tr(h.greeting)}</p>
          <p className="mt-1.5 text-sm leading-snug text-body">
            {en ? `We hid ${total} ${tr(h.things)} on this page. Can you find them all?` : `Escondimos ${total} ${h.things} en esta página. ¿${los === 'las' ? 'Las' : 'Los'} encontrás ${todos}?`}
          </p>
          <button type="button" onClick={closeIntro} className="mt-3 cursor-pointer rounded-full bg-cta px-4 pt-1.5 pb-1 font-display text-[15px] tracking-widest text-white">
            {tr('¡A BUSCAR!')}
          </button>
        </div>
        <button type="button" onClick={closeIntro} aria-label={tr('Cerrar')} className={close}>
          ×
        </button>
      </div>
    )

  return null
}
