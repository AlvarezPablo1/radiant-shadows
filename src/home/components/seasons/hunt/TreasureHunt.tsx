import { useEffect, useRef, useState } from 'react'
import { useFound, useTotal } from './huntStore'
import { FAREWELL, HUNT } from './season'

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
 * la primera vez de cada época avisa del juego, al encontrar uno muestra el contador un ratito y al juntar todos, el festejo.
 */
export function TreasureHunt() {
  const found = useFound().size
  const total = useTotal()
  const [intro, setIntro] = useState(false)
  const [count, setCount] = useState(false)
  const timer = useRef<number>(undefined)

  // el aviso aparece una sola vez por época (se recuerda que ya se vio), un momento después de entrar
  useEffect(() => {
    if (!HUNT || total === 0 || seenIntro(HUNT.key)) return
    const t = setTimeout(() => setIntro(true), 2200)
    return () => clearTimeout(t)
  }, [total > 0]) // eslint-disable-line react-hooks/exhaustive-deps

  // cada uno que se encuentra muestra el contador unos segundos (el último deja el festejo hasta cerrarlo)
  useEffect(() => {
    if (found === 0) return
    setIntro(false)
    setCount(true)
    clearTimeout(timer.current)
    if (found < total) timer.current = window.setTimeout(() => setCount(false), 3200)
  }, [found]) // eslint-disable-line react-hooks/exhaustive-deps

  if (!HUNT || total === 0) return null
  const h = HUNT
  const [los, todos] = h.feminine ? ['las', 'todas'] : ['los', 'todos']

  const closeIntro = () => {
    setIntro(false)
    try {
      localStorage.setItem(seenKey(h.key), '1')
    } catch {
      /* sin almacenamiento, el aviso vuelve a salir la próxima vez */
    }
  }

  if (count && found >= total)
    return (
      <div role="status" className={card}>
        {h.icon}
        <div>
          <p className="font-display text-[20px] leading-none tracking-[0.06em] text-white">¡ENCONTRASTE {los.toUpperCase()} {total}!</p>
          <p className="mt-1.5 text-sm leading-snug text-body">
            Juntaste {todos} {los} {h.things}. {FAREWELL[h.key]}
          </p>
        </div>
        <button type="button" onClick={() => setCount(false)} aria-label="Cerrar" className={close}>
          ×
        </button>
      </div>
    )

  if (count)
    return (
      <div role="status" className={card}>
        {h.item(found, 'w-6 shrink-0')}
        <p className="text-[15px] text-white">
          Encontraste <b>{found}</b> de {total} {h.short}
        </p>
      </div>
    )

  if (intro)
    return (
      <div role="dialog" aria-label={`Búsqueda de ${h.things}`} className={card}>
        {h.icon}
        <div>
          <p className="font-display text-[20px] leading-none tracking-[0.06em] text-white">{h.greeting}</p>
          <p className="mt-1.5 text-sm leading-snug text-body">
            Escondimos {total} {h.things} en esta página. ¿{los === 'las' ? 'Las' : 'Los'} encontrás {todos}?
          </p>
          <button type="button" onClick={closeIntro} className="mt-3 cursor-pointer rounded-full bg-cta px-4 pt-1.5 pb-1 font-display text-[15px] tracking-[0.1em] text-white">
            ¡A BUSCAR!
          </button>
        </div>
        <button type="button" onClick={closeIntro} aria-label="Cerrar" className={close}>
          ×
        </button>
      </div>
    )

  return null
}
