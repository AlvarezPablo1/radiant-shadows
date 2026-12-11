import { cx } from '../../../../shared/lib/cx'
import { IS_CHRISTMAS } from '../../../lib/season'

/** Gorrito de Papá Noel para apoyar arriba del logo (sólo en diciembre) */
export function SantaHat({ className }: { className?: string }) {
  if (!IS_CHRISTMAS) return null
  return (
    <svg aria-hidden="true" viewBox="0 0 48 40" className={cx('pointer-events-none absolute drop-shadow-[0_2px_3px_rgb(0_0_0/0.5)]', className)}>
      <defs>
        <linearGradient id="hat-red" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ff4a4a" />
          <stop offset="1" stopColor="#a8141c" />
        </linearGradient>
        <linearGradient id="hat-fur" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#d9d4ee" />
        </linearGradient>
      </defs>
      {/* el cono, con la punta caída hacia la derecha */}
      <path d="M7 31 C 9 16, 17 6, 29 5 C 37 4.5, 42 9, 42 18 C 38 13, 33 12, 31 15 C 33 20, 36 26, 39 31 Z" fill="url(#hat-red)" />
      {/* el borde de piel y el pompón */}
      <rect x="3" y="28" width="40" height="9" rx="4.5" fill="url(#hat-fur)" />
      <circle cx="42" cy="19" r="4.6" fill="url(#hat-fur)" />
    </svg>
  )
}
