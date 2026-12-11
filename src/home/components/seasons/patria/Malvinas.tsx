import { cx } from '../../../../shared/lib/cx'
import { IS_MALVINAS } from '../../../lib/season'
import { CELESTE } from './colors'
import { MALVINAS_H, MALVINAS_ICON_H, MALVINAS_ICON_PATHS, MALVINAS_PATHS } from './malvinasShape'

/** Las islas Malvinas (silueta), en celeste; con `outline`, sólo el contorno y un relleno muy suave */
export function Islands({ className, color = CELESTE, outline }: { className?: string; color?: string; outline?: boolean }) {
  return (
    <svg aria-hidden="true" viewBox={`0 0 120 ${MALVINAS_H}`} className={className}>
      <g fill={color} fillOpacity={outline ? 0.1 : 1} stroke={color} strokeWidth={outline ? 0.4 : 0.6} strokeLinejoin="round">
        {MALVINAS_PATHS.map((d) => (
          <path key={d} d={d} />
        ))}
      </g>
    </svg>
  )
}

/**
 * Las islas en chico (chip del saludo, footer): rellenas en celeste con un borde blanco finito
 * y el mar oscuro alrededor, así se distinguen bien Gran Malvina y Soledad.
 */
export function IslandsIcon({ className }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox={`-2 -2 124 ${MALVINAS_ICON_H + 4}`} className={className}>
      <g fill={CELESTE} stroke="#fff" strokeWidth="1.6" strokeLinejoin="round" paintOrder="stroke">
        {MALVINAS_ICON_PATHS.map((d) => (
          <path key={d} d={d} />
        ))}
      </g>
    </svg>
  )
}

/** El 2 de abril, las islas grandes y apenas encendidas detrás del título del héroe */
export function MalvinasBackdrop({ className }: { className?: string }) {
  if (!IS_MALVINAS) return null
  return (
    <div aria-hidden="true" className={cx('pointer-events-none absolute inset-x-0 top-[24%] flex justify-center max-md:top-[30%]', className)}>
      <Islands outline className="w-[min(860px,88vw)] opacity-60 drop-shadow-[0_0_14px_rgb(116_172_223/0.8)]" />
    </div>
  )
}
