import { cx } from '../../../../shared/lib/cx'
import { IS_HALLOWEEN } from '../../../lib/season'

/** telaraña de esquina dibujada desde (0,0): hilos que salen de la esquina y arcos que los unen */
function webPath() {
  const rays = [0, 18, 38, 58, 76, 90].map((d) => (d * Math.PI) / 180)
  let d = ''
  for (const a of rays) d += `M0 0 L${(Math.cos(a) * 100).toFixed(1)} ${(Math.sin(a) * 100).toFixed(1)} `
  // arcos entre hilos, un poco caídos hacia la esquina (así parecen hilos colgando)
  for (const r of [26, 46, 66, 86]) {
    for (let i = 0; i < rays.length - 1; i++) {
      const a1 = rays[i], a2 = rays[i + 1], mid = (a1 + a2) / 2, sag = r * 0.82
      d += `M${(Math.cos(a1) * r).toFixed(1)} ${(Math.sin(a1) * r).toFixed(1)} Q${(Math.cos(mid) * sag).toFixed(1)} ${(Math.sin(mid) * sag).toFixed(1)} ${(Math.cos(a2) * r).toFixed(1)} ${(Math.sin(a2) * r).toFixed(1)} `
    }
  }
  return d
}
const WEB = webPath()

interface Props {
  /** en qué esquina de arriba va */
  corner?: 'left' | 'right'
  /** tamaño en px */
  size?: number
  className?: string
}

/**
 * Telaraña en una esquina de arriba (sólo en la semana de Halloween).
 * Va adentro de un padre con `relative`; si la esquina es redondeada queda apoyada sobre la curva.
 */
export function Cobweb({ corner = 'left', size = 72, className }: Props) {
  if (!IS_HALLOWEEN) return null
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 100 100"
      style={{ width: size, height: size }}
      className={cx('pointer-events-none absolute top-0 z-10', corner === 'left' ? 'left-0' : 'right-0 -scale-x-100', className)}
    >
      <path d={WEB} fill="none" stroke="rgb(235 225 255 / 0.55)" strokeWidth="0.9" vectorEffect="non-scaling-stroke" />
    </svg>
  )
}
