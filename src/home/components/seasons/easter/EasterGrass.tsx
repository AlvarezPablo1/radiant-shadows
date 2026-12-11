import { cx } from '../../../../shared/lib/cx'
import { IS_EASTER } from '../../../lib/season'
import { Egg } from './Egg'

// pastito: hojas en punta de distintas alturas
const BLADES = Array.from({ length: 34 }, (_, i) => {
  const x = i * 6 + (i % 3) * 1.5
  const h = 7 + ((i * 7) % 6)
  const lean = ((i * 5) % 5) - 2
  return `M${x} 16 L ${x + 1.6 + lean} ${16 - h} L ${x + 3.4} 16 Z`
}).join(' ')

/** Pastito con huevitos escondidos sobre la línea del footer (sólo en Semana Santa); el padre va con `relative` */
export function EasterGrass({ className }: { className?: string }) {
  if (!IS_EASTER) return null
  return (
    <div aria-hidden="true" className={cx('pointer-events-none absolute bottom-full h-4 w-52', className)}>
      <Egg look={0} className="absolute bottom-0.5 left-8 w-3.5 -rotate-12" />
      <Egg look={1} className="absolute bottom-0.5 left-24 w-3" />
      <Egg look={2} className="absolute bottom-0.5 left-38 w-3.5 rotate-12" />
      <svg viewBox="0 0 208 16" preserveAspectRatio="none" className="absolute inset-0 size-full">
        <path d={BLADES} fill="#4fae5c" />
      </svg>
    </div>
  )
}
