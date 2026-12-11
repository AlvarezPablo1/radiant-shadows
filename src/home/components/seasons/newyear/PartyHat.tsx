import { cx } from '../../../../shared/lib/cx'
import { IS_NEW_YEAR } from '../../../lib/season'

/** Gorrito de cotillón para el logo (sólo la primera semana del año); va en el mismo lugar que el de Papá Noel */
export function PartyHat({ className }: { className?: string }) {
  if (!IS_NEW_YEAR) return null
  return (
    <svg aria-hidden="true" viewBox="0 0 48 40" className={cx('pointer-events-none absolute overflow-visible drop-shadow-[0_2px_3px_rgb(0_0_0/0.5)]', className)}>
      <defs>
        <clipPath id="party-cone">
          <path d="M10 33 L 24 3 L 38 33 Z" />
        </clipPath>
        <linearGradient id="party-gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffe3a3" />
          <stop offset="1" stopColor="#d9962a" />
        </linearGradient>
      </defs>
      {/* el cono violeta con rayas diagonales doradas */}
      <path d="M10 33 L 24 3 L 38 33 Z" fill="#8e44ff" />
      <g clipPath="url(#party-cone)">
        {[-6, 4, 14, 24, 34].map((y) => (
          <path key={y} d={`M0 ${y + 10} L 48 ${y - 6} L 48 ${y - 2} L 0 ${y + 14} Z`} fill="url(#party-gold)" />
        ))}
        {/* un poco de sombra del lado derecho para darle volumen */}
        <path d="M24 3 L 38 33 L 30 33 Z" fill="rgb(0 0 16 / 0.22)" />
      </g>
      {/* flequillo dorado en la base */}
      <path d="M8 31 L 11 36 L 14 31 L 17 36 L 20 31 L 23 36 L 26 31 L 29 36 L 32 31 L 35 36 L 38 31 L 40 34 L 40 31 Z" fill="url(#party-gold)" />
      <rect x="8" y="30" width="32" height="3" rx="1.5" fill="url(#party-gold)" />
      {/* pompón en la punta */}
      <circle cx="24" cy="3" r="4" fill="url(#party-gold)" />
      <circle cx="22.8" cy="1.8" r="1.3" fill="#fff7e0" />
    </svg>
  )
}
