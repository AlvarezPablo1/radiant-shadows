import { useId } from 'react'
import { cx } from '../../../../shared/lib/cx'

const SHELL = 'M10 1 C 4.5 1, 1 11, 1 16 C 1 22, 5 25, 10 25 C 15 25, 19 22, 19 16 C 19 11, 15.5 1, 10 1 Z'

/** colores de los huevitos pintados: fondo, franja y detalles */
export const EGG_LOOKS = [
  { base: '#a970ff', band: '#ffc65c', dot: '#ffffff' },
  { base: '#ffc65c', band: '#8e44ff', dot: '#ff8fcf' },
  { base: '#ff8fcf', band: '#ffffff', dot: '#8e44ff' },
  { base: '#c7a4ff', band: '#7ee2c8', dot: '#ffc65c' },
  { base: '#f4efff', band: '#a970ff', dot: '#ffc65c' },
]

/** Huevito de Pascua pintado (franja en zigzag o rayas, y lunares); `look` elige los colores y el dibujo */
export function Egg({ look = 0, className }: { look?: number; className?: string }) {
  const clip = useId()
  const c = EGG_LOOKS[look % EGG_LOOKS.length]
  return (
    <svg viewBox="0 0 20 26" className={cx('block', className)}>
      <clipPath id={clip}>
        <path d={SHELL} />
      </clipPath>
      <path d={SHELL} fill={c.base} />
      <g clipPath={`url(#${clip})`}>
        {look % 2 === 0 ? (
          <path d="M0 13 L 2.5 10.5 L 5 13 L 7.5 10.5 L 10 13 L 12.5 10.5 L 15 13 L 17.5 10.5 L 20 13 L 20 16 L 17.5 13.5 L 15 16 L 12.5 13.5 L 10 16 L 7.5 13.5 L 5 16 L 2.5 13.5 L 0 16 Z" fill={c.band} />
        ) : (
          <>
            <rect x="0" y="9" width="20" height="2.4" fill={c.band} />
            <rect x="0" y="17" width="20" height="2.4" fill={c.band} />
          </>
        )}
        <circle cx="6" cy="6" r="1.1" fill={c.dot} />
        <circle cx="13" cy="5.5" r="1.1" fill={c.dot} />
        <circle cx="5" cy="21" r="1.1" fill={c.dot} />
        <circle cx="10" cy="22.5" r="1.1" fill={c.dot} />
        <circle cx="15" cy="21" r="1.1" fill={c.dot} />
        {/* brillo arriba a la izquierda */}
        <ellipse cx="6.5" cy="9" rx="1.6" ry="3.2" fill="#fff" opacity="0.28" transform="rotate(20 6.5 9)" />
      </g>
    </svg>
  )
}
