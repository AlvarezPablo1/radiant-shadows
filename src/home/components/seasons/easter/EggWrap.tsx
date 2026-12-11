import { useId } from 'react'
import { IS_EASTER } from '../../../lib/season'
import { Egg } from './Egg'

/**
 * "Contactanos" como huevo de Pascua pintado (sólo en Semana Santa): lila, con zigzag dorado arriba, zigzag rosa abajo y lunares.
 * El botón tiene que ser `relative isolate` (así queda arriba de su fondo pero debajo del texto). `at`: dónde va el huevito.
 */
export function EggWrap({ at = '22%' }: { at?: string }) {
  const id = useId()
  if (!IS_EASTER) return null
  return (
    <span aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden rounded-[inherit] bg-[linear-gradient(180deg,#b57bff,#7a2fe0)]">
      <svg className="absolute inset-0 size-full">
        <defs>
          <pattern id={`${id}d`} width="22" height="14" patternUnits="userSpaceOnUse">
            <circle cx="4" cy="4" r="1.3" fill="#fff" fillOpacity="0.35" />
            <circle cx="15" cy="11" r="1.3" fill="#ffd36b" fillOpacity="0.45" />
          </pattern>
          <pattern id={`${id}z`} width="10" height="6" patternUnits="userSpaceOnUse">
            <path d="M0 4.5 L 5 1 L 10 4.5" fill="none" stroke="#ffd36b" strokeWidth="1.8" strokeLinejoin="round" />
          </pattern>
          <pattern id={`${id}p`} width="10" height="6" patternUnits="userSpaceOnUse">
            <path d="M0 1.5 L 5 5 L 10 1.5" fill="none" stroke="#ffb3e6" strokeWidth="1.8" strokeLinejoin="round" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#${id}d)`} />
      </svg>
      {/* zigzag dorado arriba y rosa abajo */}
      <svg className="absolute inset-x-0 top-0 h-1.5 w-full">
        <rect width="100%" height="100%" fill={`url(#${id}z)`} />
      </svg>
      <svg className="absolute inset-x-0 bottom-0 h-1.5 w-full">
        <rect width="100%" height="100%" fill={`url(#${id}p)`} />
      </svg>
      <span style={{ left: at }} className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2">
        <Egg look={1} className="w-2.5 drop-shadow-[0_0_3px_#ffd36b]" />
      </span>
    </span>
  )
}
