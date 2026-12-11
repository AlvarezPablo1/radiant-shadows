import type { CSSProperties } from 'react'
import { IS_HALLOWEEN } from '../../../lib/season'

// ala izquierda (puntos absolutos); la derecha es la misma reflejada sobre el centro del cuerpo (x = 32)
const WING = 'M30 11 C 24 5, 14 2, 3 5 C 6 8, 6 11, 4 14 C 8 13, 11 14, 12 17 C 15 15, 19 16, 21 19 C 23 16, 27 16, 30 17 Z'
const mirror = (d: string) => d.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, x: string, y: string) => `${64 - Number(x)} ${y}`)
const COLORS = { fill: '#0b0614', stroke: '#5b3f86' }

/**
 * Murciélago: el cuerpo queda quieto y cada ala gira desde el hombro (arriba y abajo), como un aleteo de verdad.
 * Sólo se animan las rotaciones de las alas, que es liviano.
 */
function Bat() {
  const wing = 'origin-right [transform-box:fill-box]'
  return (
    <svg viewBox="0 0 64 28" className="block w-full overflow-visible">
      <path d={WING} {...COLORS} strokeWidth="0.7" className={`${wing} animate-wing-left`} />
      <path d={mirror(WING)} {...COLORS} strokeWidth="0.7" className="origin-left animate-wing-right [transform-box:fill-box]" />
      {/* orejas, cabeza y cuerpo */}
      <path d="M30.2 7.5 L 29.6 3.6 L 31.6 6.2 Z M33.8 7.5 L 34.4 3.6 L 32.4 6.2 Z" {...COLORS} strokeWidth="0.5" />
      <circle cx="32" cy="8.6" r="2.8" {...COLORS} strokeWidth="0.6" />
      <ellipse cx="32" cy="14.5" rx="3.2" ry="5" {...COLORS} strokeWidth="0.6" />
      <circle cx="31" cy="8.3" r="0.6" fill="#ff8a1f" />
      <circle cx="33" cy="8.3" r="0.6" fill="#ff8a1f" />
    </svg>
  )
}

// cada uno cruza a su altura, tamaño y ritmo (con pausas largas entre pasadas)
const BATS = [
  { top: 18, size: 96, dur: 13, delay: 0.5 },
  { top: 30, size: 68, dur: 16, delay: 4 },
  { top: 12, size: 54, dur: 19, delay: 9 },
  { top: 42, size: 82, dur: 15, delay: 11.5 },
  { top: 24, size: 48, dur: 21, delay: 6.5 },
]

/** Murciélagos que cruzan volando el héroe cada tanto, detrás de los textos (sólo en la semana de Halloween) */
export function Bats() {
  if (!IS_HALLOWEEN) return null
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {BATS.map((b, i) => (
        <span
          key={i}
          style={{ top: `${b.top}%`, width: b.size, animationDuration: `${b.dur}s`, animationDelay: `${b.delay}s`, '--rise': `${-(4 + (i % 3) * 3)}vh` } as CSSProperties}
          className="absolute -left-20 block animate-bat-fly opacity-0"
        >
          <Bat />
        </span>
      ))}
    </div>
  )
}
