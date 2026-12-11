import { cx } from '../../../../shared/lib/cx'
import { IS_CHRISTMAS } from '../../../lib/season'

interface Props {
  /** cuántas curvas cuelgan a lo ancho */
  swags?: number
  /** cuánto cae cada curva, en px */
  sag?: number
  className?: string
}

const COLORS = ['#a970ff', '#ffb347', '#ff6fb5', '#3dd6c6', '#ffffff']
const PER_SWAG = [0.22, 0.5, 0.78]

/** Guirnalda de lucecitas que cuelga en curvas (sólo en diciembre); las luces titilan */
export function Garland({ swags = 7, sag = 16, className }: Props) {
  if (!IS_CHRISTMAS) return null
  // el cable: una curva por tramo (las luces se ubican sobre la misma curva: y = 4·sag·t·(1−t))
  const wire = Array.from({ length: swags }, (_, i) => `M${i * 100} 0 Q${i * 100 + 50} ${sag * 2} ${(i + 1) * 100} 0`).join(' ')
  const bulbs = Array.from({ length: swags }, (_, i) =>
    PER_SWAG.map((t, j) => {
      const n = i * PER_SWAG.length + j
      return { x: ((i + t) / swags) * 100, y: 4 * sag * t * (1 - t), tilt: (0.5 - t) * -50, color: COLORS[n % COLORS.length], n }
    }),
  ).flat()
  return (
    <div aria-hidden="true" style={{ height: sag + 14 }} className={cx('pointer-events-none absolute inset-x-0', className)}>
      <svg viewBox={`0 0 ${swags * 100} ${sag + 14}`} preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible">
        <path d={wire} fill="none" stroke="#1d4d33" strokeWidth={2} vectorEffect="non-scaling-stroke" />
      </svg>
      {bulbs.map((b) => (
        <span key={b.n} style={{ left: `${b.x}%`, top: b.y, rotate: `${b.tilt}deg` }} className="absolute origin-top -translate-x-1/2">
          <span className="mx-auto block h-1 w-1.5 rounded-t-[1px] bg-[#2b3a2f]" />
          <span
            style={{ background: b.color, boxShadow: `0 0 8px 2px ${b.color}`, animationDelay: `${(b.n * 0.37) % 1.6}s`, animationDuration: `${1.4 + (b.n % 3) * 0.5}s` }}
            className="block h-2.5 w-1.75 animate-twinkle rounded-full"
          />
        </span>
      ))}
    </div>
  )
}
