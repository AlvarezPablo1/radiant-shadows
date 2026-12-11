import { cx } from '../../../../shared/lib/cx'
import { IS_MALVINAS, PATRIA } from '../../../lib/season'
import { CELESTE } from './colors'

interface Props {
  /** cuántas curvas de hilo a lo ancho */
  swags?: number
  /** banderines por curva */
  flags?: number
  className?: string
}

const SAG = 14 // cuánto cuelga el hilo en el medio de cada curva, en px

/** Banderines celestes y blancos colgando de un hilo debajo del nav (en las fechas patrias, menos el 2 de abril), que se mecen */
export function Bunting({ swags = 8, flags = 5, className }: Props) {
  if (!PATRIA || IS_MALVINAS) return null
  const W = swags * 100
  const swag = Array.from({ length: swags }, (_, i) => `M${i * 100} 0 Q${i * 100 + 50} ${SAG * 2} ${(i + 1) * 100} 0`).join(' ')
  const list = Array.from({ length: swags * flags }, (_, n) => {
    const t = ((n % flags) + 0.5) / flags
    // la altura del hilo en ese punto de la curva
    return { n, x: ((Math.floor(n / flags) + t) / swags) * 100, y: 4 * SAG * t * (1 - t) }
  })
  return (
    <div aria-hidden="true" className={cx('pointer-events-none absolute inset-x-0 h-10', className)}>
      <svg viewBox={`0 0 ${W} ${SAG}`} preserveAspectRatio="none" style={{ height: SAG }} className="absolute inset-x-0 top-0 w-full overflow-visible">
        <path d={swag} fill="none" stroke="#e8eef5" strokeOpacity="0.7" strokeWidth={1.2} vectorEffect="non-scaling-stroke" />
      </svg>
      {list.map(({ n, x, y }) => (
        <svg
          key={n}
          viewBox="0 0 14 18"
          style={{ left: `${x}%`, top: y - 1, animationDelay: `${(n * 0.37) % 2.4}s` }}
          className="absolute w-3.5 -translate-x-1/2 origin-top animate-sway-soft drop-shadow-[0_2px_2px_rgb(0_0_0/0.35)]"
        >
          <path d="M0 0 H14 L7 18 Z" fill={n % 2 ? '#ffffff' : CELESTE} />
          <path d="M0 0 H14 L7 18 Z" fill="none" stroke="rgb(0 0 0 / 0.12)" strokeWidth="0.6" />
        </svg>
      ))}
    </div>
  )
}
