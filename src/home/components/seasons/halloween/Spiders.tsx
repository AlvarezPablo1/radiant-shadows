import type { CSSProperties } from 'react'
import { cx } from '../../../../shared/lib/cx'
import { IS_HALLOWEEN } from '../../../lib/season'

interface Props {
  /** dónde cuelga cada araña (en % del ancho) y cuánto baja (px) */
  spiders?: { x: number; len: number }[]
  className?: string
}

/** una arañita negra con patas, vista desde arriba */
function Spider() {
  return (
    <svg viewBox="0 0 24 20" className="block w-7">
      <g fill="none" stroke="#1a1026" strokeWidth="1.4" strokeLinecap="round">
        {[-1, 1].map((s) => (
          <g key={s} transform={s < 0 ? 'translate(24 0) scale(-1 1)' : undefined}>
            <path d="M14 9 L19 4 L23 6" />
            <path d="M14 10 L20 8 L23 11" />
            <path d="M14 11 L20 12 L22 16" />
            <path d="M13 12 L17 16 L18 20" />
          </g>
        ))}
      </g>
      <ellipse cx="12" cy="9" rx="2.6" ry="2.4" fill="#1a1026" />
      <ellipse cx="12" cy="13.5" rx="3.6" ry="4" fill="#1a1026" stroke="#5b3f86" strokeWidth="0.6" />
      <circle cx="11" cy="8.4" r="0.6" fill="#ff8a1f" />
      <circle cx="13" cy="8.4" r="0.6" fill="#ff8a1f" />
    </svg>
  )
}

const DEFAULT = [
  { x: 12, len: 54 },
  { x: 31, len: 30 },
  { x: 68, len: 44 },
  { x: 88, len: 62 },
]

/**
 * Arañitas colgando de un hilo debajo del nav (sólo en la semana de Halloween).
 * Suben y bajan despacio; el hilo se estira con la misma animación que la araña (sólo transform, liviano).
 */
export function Spiders({ spiders = DEFAULT, className }: Props) {
  if (!IS_HALLOWEEN) return null
  return (
    <div aria-hidden="true" className={cx('pointer-events-none absolute inset-x-0 h-0', className)}>
      {spiders.map((s, i) => {
        const style = { left: `${s.x}%`, '--len': `${s.len}px`, animationDelay: `${-i * 1.7}s`, animationDuration: `${5 + (i % 3)}s` } as CSSProperties
        return (
          <span key={i} style={style} className="absolute top-0">
            <span style={{ height: s.len, animationDelay: style.animationDelay, animationDuration: style.animationDuration }} className="absolute top-0 left-0 block w-px origin-top animate-spider-thread bg-white/60" />
            <span style={style} className="absolute top-0 left-0 block -translate-x-1/2 animate-spider-drop">
              <Spider />
            </span>
          </span>
        )
      })}
    </div>
  )
}
