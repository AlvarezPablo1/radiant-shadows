import { IS_CHRISTMAS } from '../../../lib/season'

const RIBBON = '#ffc65c'
const RIBBON_DARK = '#d98e1f'

/**
 * Envoltorio de regalo para un botón redondeado (sólo en diciembre): papel con rayitas, una cinta dorada que lo cruza y un moño arriba.
 * El botón tiene que ser `relative isolate` (así el papel queda arriba de su fondo pero debajo del texto).
 */
export function GiftWrap({ at = '22%' }: { at?: string }) {
  if (!IS_CHRISTMAS) return null
  return (
    <>
      <span aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden rounded-[inherit]">
        {/* papel: rayitas diagonales suaves */}
        <span className="absolute inset-0 bg-[repeating-linear-gradient(135deg,rgb(255_255_255/0.1)_0_6px,transparent_6px_14px)]" />
        {/* cinta vertical */}
        <span
          style={{ left: at, background: `linear-gradient(90deg, ${RIBBON_DARK}, ${RIBBON} 45%, ${RIBBON_DARK})` }}
          className="absolute inset-y-0 w-2 -translate-x-1/2 shadow-[0_0_6px_rgb(0_0_0/0.35)]"
        />
      </span>
      {/* moño arriba de la cinta */}
      <svg aria-hidden="true" viewBox="0 0 40 24" style={{ left: at }} className="pointer-events-none absolute -top-3.5 z-10 w-9 -translate-x-1/2 drop-shadow-[0_2px_2px_rgb(0_0_0/0.45)]">
        <path d="M20 14 C 12 2, 2 4, 4 12 C 5 17, 13 17, 20 14 Z" fill={RIBBON} stroke={RIBBON_DARK} strokeWidth="1.2" />
        <path d="M20 14 C 28 2, 38 4, 36 12 C 35 17, 27 17, 20 14 Z" fill={RIBBON} stroke={RIBBON_DARK} strokeWidth="1.2" />
        <path d="M18 15 L 13 23 L 16 22.5 L 18.5 24 Z M22 15 L 27 23 L 24 22.5 L 21.5 24 Z" fill={RIBBON_DARK} />
        <rect x="16.5" y="10.5" width="7" height="7" rx="2.5" fill={RIBBON} stroke={RIBBON_DARK} strokeWidth="1.2" />
      </svg>
    </>
  )
}
