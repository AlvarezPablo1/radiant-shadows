import { cx } from '../../../../shared/lib/cx'
import { IS_NEW_YEAR } from '../../../lib/season'

/** botella de champán con etiqueta dorada y cuello envuelto */
function Bottle({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 48" className={cx('block', className)}>
      <path d="M6 2 H 10 V 14 C 10 18, 14 20, 14 26 V 46 C 14 47, 13 48, 12 48 H 4 C 3 48, 2 47, 2 46 V 26 C 2 20, 6 18, 6 14 Z" fill="#1d3b2a" stroke="#0e1f16" strokeWidth="0.6" />
      {/* papel dorado del cuello y etiqueta */}
      <path d="M5.6 1 H 10.4 V 13 H 5.6 Z" fill="#ffc65c" />
      <rect x="2.6" y="30" width="10.8" height="9" rx="1" fill="#f4efff" />
      <rect x="2.6" y="31.5" width="10.8" height="1.4" fill="#ffc65c" />
      <rect x="2.6" y="36.2" width="10.8" height="1.4" fill="#ffc65c" />
      {/* brillo del vidrio */}
      <path d="M4 25 V 44" stroke="#fff" strokeOpacity="0.25" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  )
}

/** copa de champán con burbujitas */
function Glass({ className, tilt = 0 }: { className?: string; tilt?: number }) {
  return (
    <svg viewBox="0 0 16 30" style={{ rotate: `${tilt}deg` }} className={cx('block origin-bottom', className)}>
      <path d="M3 1 H 13 L 11.5 13 C 11 16, 9.5 17, 8.6 17 V 26 H 11.5 V 28 H 4.5 V 26 H 7.4 V 17 C 6.5 17, 5 16, 4.5 13 Z" fill="#ffffff" fillOpacity="0.16" stroke="#e9e2f7" strokeOpacity="0.8" strokeWidth="0.7" />
      <path d="M3.6 5 H 12.4 L 11.4 13 C 11 15.4, 9.6 16.2, 8 16.2 C 6.4 16.2, 5 15.4, 4.6 13 Z" fill="#ffd36b" fillOpacity="0.85" />
      <circle cx="6.6" cy="10" r="0.6" fill="#fff" />
      <circle cx="9" cy="8" r="0.5" fill="#fff" />
      <circle cx="8.2" cy="12.4" r="0.55" fill="#fff" />
    </svg>
  )
}

/** Botellas y copas de champán (dos brindando) apoyadas sobre la línea del footer (sólo la primera semana del año); el padre va con `relative` */
export function ToastRow({ className }: { className?: string }) {
  if (!IS_NEW_YEAR) return null
  return (
    <div aria-hidden="true" className={cx('pointer-events-none absolute bottom-full flex items-end gap-1.5 drop-shadow-[0_0_8px_rgb(255_198_92/0.3)]', className)}>
      <Bottle className="w-3.5" />
      <Glass className="w-3.5" tilt={10} />
      <Glass className="-ml-0.5 w-3.5" tilt={-10} />
      <Bottle className="ml-4 w-3" />
      <Glass className="w-3" />
    </div>
  )
}
