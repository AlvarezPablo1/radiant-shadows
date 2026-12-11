import { cx } from '../../../../shared/lib/cx'
import { IS_EASTER } from '../../../lib/season'

/** Orejas de conejo que asoman por detrás del logo (sólo en Semana Santa); una apenas doblada y la otra se mueve cada tanto */
export function BunnyEars({ className }: { className?: string }) {
  if (!IS_EASTER) return null
  return (
    <svg aria-hidden="true" viewBox="0 0 48 40" className={cx('pointer-events-none absolute -z-10 overflow-visible', className)}>
      {/* izquierda: derecha y con un movimiento cada tanto */}
      <g className="origin-bottom animate-ear-twitch [transform-box:fill-box]">
        <path d="M14 40 C 8 28, 7 10, 12 3 C 17 -2, 21 10, 21 22 C 21 30, 20 36, 19 40 Z" fill="#efe7fb" stroke="#c7a4ff" strokeWidth="1" />
        <path d="M15.5 36 C 11.5 27, 11 13, 13.5 8 C 16 5, 18 13, 18 22 C 18 28, 17.5 32, 17 36 Z" fill="#ffb3d6" />
      </g>
      {/* derecha: con la punta doblada hacia afuera */}
      <path d="M29 40 C 28 32, 28 22, 31 15 C 33 10, 38 7, 44 9 C 41 11, 38 14, 37 19 C 36 26, 36 34, 35 40 Z" fill="#efe7fb" stroke="#c7a4ff" strokeWidth="1" />
      <path d="M31 37 C 30.5 30, 31 22, 33 17 C 34.5 13.5, 37 11.5, 40 11 C 37.5 13.5, 35.5 17, 34.5 22 C 33.8 27, 33.5 32, 33 37 Z" fill="#ffb3d6" />
    </svg>
  )
}
