import { useMemo } from 'react'
import { cx } from '../../../../shared/lib/cx'
import { IS_CHRISTMAS } from '../../../lib/season'

interface Props {
  /** cuántos montoncitos tiene (más para los bordes anchos) */
  bumps?: number
  /** alto de la nieve en px */
  height?: number
  /** para que no todas las capas sean iguales */
  seed?: number
  /** qué parte del ancho cubre (0 a 1): la nieve no tapa todo el borde */
  span?: number
  /** dónde se acumula: a la izquierda, al centro o a la derecha */
  align?: 'left' | 'center' | 'right'
  /** posición a lo ancho (por defecto apenas adentro de las esquinas redondeadas) */
  className?: string
}

/** número pseudoaleatorio estable (la misma forma en cada carga) */
function random(seed: number) {
  let s = seed * 9301 + 49297
  return () => {
    s = (s * 9301 + 49297) % 233280
    return s / 233280
  }
}

/** contorno de la nieve: montoncitos arriba, base sobre el borde (y = 14) y alguna gota que cae un poco */
function snowPath(bumps: number, seed: number) {
  const rnd = random(seed)
  const W = bumps * 30
  const base = 14
  const pts: [number, number][] = []
  for (let x = 0; x <= W; x += 15) {
    const t = x / W
    // se afina hacia las puntas
    const env = Math.pow(Math.min(1, t / 0.08, (1 - t) / 0.08), 0.7)
    const top = 1 + rnd() * 5
    pts.push([x, base - (base - top) * env])
  }
  // curva suave por los puntos (Catmull-Rom a Bézier)
  let d = `M0 ${base} L${pts[0][0]} ${pts[0][1].toFixed(1)}`
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)]
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6]
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6]
    d += ` C${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${p2[0]} ${p2[1].toFixed(1)}`
  }
  // la base, de derecha a izquierda, con alguna gota colgando
  d += ` L${W} ${base}`
  for (let x = W - 30; x > 15; x -= 30) {
    if (rnd() < 0.35) {
      const w = 6 + rnd() * 6
      d += ` L${(x + w).toFixed(1)} ${base} Q${x} ${(base + 4 + rnd() * 3).toFixed(1)} ${(x - w).toFixed(1)} ${base}`
    }
  }
  return { d: d + ` L0 ${base} Z`, W }
}

/**
 * Nieve acumulada sobre el borde de arriba de un elemento (sólo en diciembre).
 * Va adentro de un padre con `relative` que no recorte (sin overflow-hidden).
 */
export function SnowCap({ bumps = 10, height = 16, seed = 1, span = 0.55, align = 'left', className = 'inset-x-3' }: Props) {
  const { d, W } = useMemo(() => snowPath(bumps, seed), [bumps, seed])
  if (!IS_CHRISTMAS) return null
  return (
    // la base de la nieve (el 70 % de su alto) queda 2px adentro del borde, así se ve apoyada
    <div aria-hidden="true" style={{ height, bottom: `calc(100% - ${height * 0.3 + 2}px)` }} className={cx('pointer-events-none absolute z-10', className)}>
      <svg
        viewBox={`0 0 ${W} 20`}
        preserveAspectRatio="none"
        style={{ width: `${span * 100}%` }}
        className={cx('block h-full drop-shadow-[0_3px_4px_rgb(0_0_16/0.45)]', align === 'center' && 'mx-auto', align === 'right' && 'ml-auto')}
      >
        <defs>
          <linearGradient id={`snow-${seed}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ffffff" />
            <stop offset="0.65" stopColor="#f1f0ff" />
            <stop offset="1" stopColor="#cfc6f2" />
          </linearGradient>
        </defs>
        <path d={d} fill={`url(#snow-${seed})`} />
      </svg>
    </div>
  )
}
