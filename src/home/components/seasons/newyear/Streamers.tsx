import { cx } from '../../../../shared/lib/cx'
import { IS_NEW_YEAR } from '../../../lib/season'

interface Props {
  /** cuántas curvas de cinta a lo ancho */
  swags?: number
  className?: string
}

const COLORS = ['#a970ff', '#ffc65c', '#ff6fb5', '#c7a4ff', '#ffe3a3']

/** Serpentinas (sólo la primera semana del año): dos cintas que cuelgan en curvas y tiras enruladas en cada unión, que se mecen */
export function Streamers({ swags = 8, className }: Props) {
  if (!IS_NEW_YEAR) return null
  const W = swags * 100
  const swag = (dy: number) => Array.from({ length: swags }, (_, i) => `M${i * 100} ${dy} Q${i * 100 + 50} ${dy + 30} ${(i + 1) * 100} ${dy}`).join(' ')
  // tiras enruladas en las uniones (sin la primera y la última, que quedan en el borde)
  const curls = Array.from({ length: swags - 1 }, (_, i) => ({ x: ((i + 1) / swags) * 100, color: COLORS[i % COLORS.length], long: i % 2 === 0, n: i }))
  return (
    <div aria-hidden="true" className={cx('pointer-events-none absolute inset-x-0 h-12', className)}>
      <svg viewBox={`0 0 ${W} 40`} preserveAspectRatio="none" className="absolute inset-x-0 top-0 h-6 w-full overflow-visible">
        <path d={swag(0)} fill="none" stroke="#a970ff" strokeWidth={3.5} strokeLinecap="round" vectorEffect="non-scaling-stroke" />
        <path d={swag(2)} fill="none" stroke="#ffc65c" strokeWidth={2} strokeDasharray="6 5" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
      </svg>
      {curls.map((c) => (
        <svg
          key={c.n}
          viewBox="0 0 12 48"
          style={{ left: `${c.x}%`, animationDelay: `${(c.n * 0.45) % 2}s`, height: c.long ? 46 : 32 }}
          className="absolute top-0 w-3 -translate-x-1/2 origin-top animate-sway overflow-visible"
        >
          <path d="M6 0 C 12 5, 0 9, 6 14 C 12 19, 0 23, 6 28 C 12 33, 0 37, 6 42 C 9 45, 7 47, 6 48" fill="none" stroke={c.color} strokeWidth={2.4} strokeLinecap="round" />
        </svg>
      ))}
    </div>
  )
}
