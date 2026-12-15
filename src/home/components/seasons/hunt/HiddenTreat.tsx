import { useEffect, useState } from 'react'
import { cx } from '../../../../shared/lib/cx'
import { findTreat, registerTreat, useFound, useHuntDone } from './huntStore'
import { HUNT } from './season'
import { tr } from '../../../../shared/i18n/tr'

/**
 * Algo escondido de la búsqueda de la época (huevito, regalito o calabacita). Al tocarlo salta y desaparece, y suma al contador.
 * Va adentro de un contenedor `relative`; `className` lo ubica (p. ej. `top-4 right-[6%]`). Fuera de esas fechas no se muestra.
 */
export function HiddenTreat({ id, look = 0, className }: { id: string; look?: number; className?: string }) {
  const found = useFound()
  const done = useHuntDone()
  const [popping, setPopping] = useState(false)
  // se anota en el total de la búsqueda mientras está en la página
  useEffect(() => (HUNT ? registerTreat(id) : undefined), [id])
  // ya encontrado, o la búsqueda de esta época ya se completó (el último sigue visible mientras salta)
  if (!HUNT || ((found.has(id) || done) && !popping)) return null
  const pick = () => {
    if (popping) return
    setPopping(true)
    findTreat(id)
    setTimeout(() => setPopping(false), 550)
  }
  return (
    <button
      type="button"
      onClick={pick}
      aria-label={tr(HUNT.label)}
      className={cx('absolute z-10 grid size-10 cursor-pointer place-items-center', popping && 'pointer-events-none animate-egg-pop', className)}
    >
      {HUNT.item(look, 'w-5 -rotate-12 drop-shadow-[0_0_6px_rgb(255_211_107/0.55)] transition-transform duration-200 hover:scale-125 hover:rotate-0')}
    </button>
  )
}
