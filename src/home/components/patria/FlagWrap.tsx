import { PATRIA } from '../../lib/season'
import { Sun } from './Sun'

/**
 * "Contactanos" celeste (fechas patrias): celeste con una franja blanca finita arriba y abajo, como la bandera, y el Sol de Mayo.
 * El botón tiene que ser `relative isolate` (así queda arriba de su fondo pero debajo del texto). `at`: dónde va el sol.
 */
export function FlagWrap({ at = '22%' }: { at?: string }) {
  if (!PATRIA) return null
  return (
    <span aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden rounded-[inherit] bg-[linear-gradient(180deg,#86bde8,#3f7fc0)]">
      <span className="absolute inset-x-0 top-[3px] h-[3px] bg-white/85" />
      <span className="absolute inset-x-0 bottom-[3px] h-[3px] bg-white/85" />
      <span style={{ left: at }} className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2">
        <Sun className="size-3.5 drop-shadow-[0_0_3px_#ffd36b]" />
      </span>
    </span>
  )
}
