import { cx } from '../../../../shared/lib/cx'
import { IS_EASTER } from '../../../lib/season'
import { Egg } from './Egg'

interface Props {
  /** cuántas curvas cuelgan a lo ancho */
  swags?: number
  /** cuánto cae cada curva, en px */
  sag?: number
  className?: string
}

const PER_SWAG = [0.25, 0.5, 0.75]

/** Guirnalda de huevitos pintados que cuelga en curvas debajo del nav (sólo en Semana Santa); los huevitos se mecen apenas */
export function EggGarland({ swags = 7, sag = 14, className }: Props) {
  if (!IS_EASTER) return null
  // el hilo: una curva por tramo (los huevitos van sobre la misma curva: y = 4·sag·t·(1−t))
  const string = Array.from({ length: swags }, (_, i) => `M${i * 100} 0 Q${i * 100 + 50} ${sag * 2} ${(i + 1) * 100} 0`).join(' ')
  const eggs = Array.from({ length: swags }, (_, i) =>
    PER_SWAG.map((t, j) => ({ x: ((i + t) / swags) * 100, y: 4 * sag * t * (1 - t), n: i * PER_SWAG.length + j })),
  ).flat()
  return (
    <div aria-hidden="true" style={{ height: sag + 20 }} className={cx('pointer-events-none absolute inset-x-0', className)}>
      <svg viewBox={`0 0 ${swags * 100} ${sag + 20}`} preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible">
        <path d={string} fill="none" stroke="#c7a4ff" strokeOpacity={0.55} strokeWidth={1.2} vectorEffect="non-scaling-stroke" />
      </svg>
      {eggs.map((e) => (
        <span
          key={e.n}
          style={{ left: `${e.x}%`, top: e.y, animationDelay: `${-(e.n * 0.53) % 2.4}s`, animationDuration: `${2.6 + (e.n % 3) * 0.5}s` }}
          className="absolute origin-top -translate-x-1/2 animate-sway-soft"
        >
          <span className="mx-auto block h-1 w-px bg-[#c7a4ff]/60" />
          <Egg look={e.n} className="w-2.5 drop-shadow-[0_2px_3px_rgb(0_0_0/0.4)]" />
        </span>
      ))}
    </div>
  )
}
