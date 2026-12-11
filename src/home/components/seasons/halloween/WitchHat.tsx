import { cx } from '../../../../shared/lib/cx'
import { IS_HALLOWEEN } from '../../../lib/season'

/** Sombrero de bruja para el logo (sólo en la semana de Halloween); va en el mismo lugar que los otros gorritos */
export function WitchHat({ className }: { className?: string }) {
  if (!IS_HALLOWEEN) return null
  return (
    <svg aria-hidden="true" viewBox="0 0 48 40" className={cx('pointer-events-none absolute overflow-visible drop-shadow-[0_2px_3px_rgb(0_0_0/0.6)]', className)}>
      <defs>
        <linearGradient id="witch-hat" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#3a2a52" />
          <stop offset="1" stopColor="#120a1f" />
        </linearGradient>
      </defs>
      {/* la copa, con la punta doblada hacia atrás */}
      <path d="M14 31 C 17 22, 19 14, 22 8 C 24 4, 28 1, 33 2 C 30 4, 28 7, 28.5 11 C 29.5 18, 32 25, 34 31 Z" fill="url(#witch-hat)" stroke="#5b3f86" strokeWidth="0.8" />
      {/* el ala */}
      <ellipse cx="24" cy="32" rx="21" ry="4.5" fill="url(#witch-hat)" stroke="#5b3f86" strokeWidth="0.8" />
      {/* cinta violeta con hebilla dorada */}
      <path d="M14.2 27.5 C 20 29, 28 29, 33.2 27.5 L 34 31 C 28 32.6, 20 32.6, 13.6 31 Z" fill="#8e44ff" />
      <rect x="21" y="27.4" width="6" height="5" rx="0.8" fill="none" stroke="#ffc65c" strokeWidth="1.4" />
    </svg>
  )
}
