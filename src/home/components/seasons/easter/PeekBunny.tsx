import { cx } from '../../../../shared/lib/cx'
import { IS_EASTER } from '../../../lib/season'

/**
 * Conejito que se asoma por el borde de arriba de una tarjeta (sólo en Semana Santa): se ven las orejas, los ojos y la nariz.
 * Va adentro del contenedor `relative` de la tarjeta; `className` lo ubica a lo ancho (p. ej. `right-8`).
 */
export function PeekBunny({ className }: { className?: string }) {
  if (!IS_EASTER) return null
  return (
    <svg aria-hidden="true" viewBox="0 0 44 36" className={cx('pointer-events-none absolute bottom-full z-10 -mb-px w-12 overflow-visible', className)}>
      {/* orejas (la izquierda se mueve cada tanto) */}
      <g className="origin-bottom animate-ear-twitch [transform-box:fill-box]">
        <path d="M14 24 C 9 16, 9 3, 13 1 C 17 -1, 19 10, 19 20 Z" fill="#efe7fb" stroke="#c7a4ff" strokeWidth="0.8" />
        <path d="M15 21 C 12 15, 12 6, 14 4 C 16 3, 17 11, 17 19 Z" fill="#ffb3d6" />
      </g>
      <path d="M30 24 C 35 16, 35 3, 31 1 C 27 -1, 25 10, 25 20 Z" fill="#efe7fb" stroke="#c7a4ff" strokeWidth="0.8" />
      <path d="M29 21 C 32 15, 32 6, 30 4 C 28 3, 27 11, 27 19 Z" fill="#ffb3d6" />
      {/* media cabeza, cortada justo en el borde de la tarjeta */}
      <path d="M6 36 C 6 25, 13 19, 22 19 C 31 19, 38 25, 38 36 Z" fill="#efe7fb" stroke="#c7a4ff" strokeWidth="0.8" />
      <circle cx="16.5" cy="28" r="2" fill="#1a1026" />
      <circle cx="27.5" cy="28" r="2" fill="#1a1026" />
      <circle cx="17.1" cy="27.3" r="0.6" fill="#fff" />
      <circle cx="28.1" cy="27.3" r="0.6" fill="#fff" />
      <path d="M20.5 32 L 23.5 32 L 22 33.8 Z" fill="#ff8fbf" />
      {/* las patitas apoyadas en el borde */}
      <ellipse cx="11" cy="35.5" rx="4" ry="2" fill="#efe7fb" stroke="#c7a4ff" strokeWidth="0.8" />
      <ellipse cx="33" cy="35.5" rx="4" ry="2" fill="#efe7fb" stroke="#c7a4ff" strokeWidth="0.8" />
    </svg>
  )
}
