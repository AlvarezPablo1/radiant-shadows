import { cx } from '../../../../shared/lib/cx'
import { IS_MALVINAS, PATRIA } from '../../../lib/season'
import { CELESTE } from './colors'

/** escarapela: celeste, blanca y celeste, con el borde plisado; con `mourning`, con el crespón negro de luto (2 de abril) */
export function CockadeIcon({ className, mourning }: { className?: string; mourning?: boolean }) {
  // el borde plisado: 28 ondas alrededor
  const pleats = (r: number, depth: number) =>
    Array.from({ length: 57 }, (_, i) => {
      const a = (i / 56) * Math.PI * 2
      const rr = i % 2 === 0 ? r : r - depth
      return `${i ? 'L' : 'M'}${(Math.cos(a) * rr).toFixed(2)} ${(Math.sin(a) * rr).toFixed(2)}`
    }).join(' ') + 'Z'
  return (
    <svg aria-hidden="true" viewBox={mourning ? '-20 -20 40 50' : '-20 -20 40 40'} className={className}>
      {mourning && (
        <g fill="#111114" stroke="#3a3a42" strokeWidth="0.6" strokeLinejoin="round">
          {/* las dos cintas del crespón, que cuelgan por detrás */}
          <path d="M-4 4 L -12 28 L -8 26 L -6 30 L 1 6 Z" />
          <path d="M4 4 L 12 28 L 8 26 L 6 30 L -1 6 Z" />
        </g>
      )}
      <path d={pleats(19, 1.6)} fill={CELESTE} stroke="#4f8cc4" strokeWidth="0.6" strokeLinejoin="round" />
      <path d={pleats(13.5, 1.2)} fill="#fff" stroke="#d7e6f3" strokeWidth="0.5" strokeLinejoin="round" />
      <circle r="7" fill={CELESTE} />
      {/* pliegues: líneas finas desde el centro */}
      <g stroke="#4f8cc4" strokeOpacity="0.45" strokeWidth="0.5">
        {Array.from({ length: 14 }, (_, i) => (
          <line key={i} x1="0" y1="-7.5" x2="0" y2="-18" transform={`rotate(${(i / 14) * 360})`} />
        ))}
      </g>
      <circle r="2.2" fill="#fff" fillOpacity="0.85" />
    </svg>
  )
}

/** Escarapela prendida en el logo (sólo en las fechas patrias); va en el mismo lugar que los gorritos */
export function Cockade({ className }: { className?: string }) {
  if (!PATRIA) return null
  return <CockadeIcon mourning={IS_MALVINAS} className={cx('pointer-events-none absolute drop-shadow-[0_2px_3px_rgb(0_0_0/0.5)]', className)} />
}
