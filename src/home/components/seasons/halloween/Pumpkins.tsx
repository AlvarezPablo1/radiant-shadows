import { cx } from '../../../../shared/lib/cx'
import { IS_HALLOWEEN } from '../../../lib/season'

/** calabaza tallada, con la carita iluminada */
export function Pumpkin({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 34" className={cx('block', className)}>
      <path d="M19 7 C 19 4, 20 2, 23 1" fill="none" stroke="#3f7d3a" strokeWidth="2.6" strokeLinecap="round" />
      <ellipse cx="11" cy="20" rx="9" ry="12" fill="#d9590b" />
      <ellipse cx="29" cy="20" rx="9" ry="12" fill="#d9590b" />
      <ellipse cx="20" cy="20" rx="10" ry="13" fill="#f07a1a" />
      <path d="M14 16 L 17 20 L 11 20 Z M26 16 L 29 20 L 23 20 Z" fill="#ffd36b" />
      <path d="M11 24 C 15 28, 25 28, 29 24 L 26 25.5 L 24 24.5 L 22 26 L 20 24.5 L 18 26 L 16 24.5 L 14 25.5 Z" fill="#ffd36b" />
    </svg>
  )
}

/** Calabacitas apoyadas sobre una línea (la del footer) en la semana de Halloween; el padre va con `relative` */
export function PumpkinRow({ className }: { className?: string }) {
  if (!IS_HALLOWEEN) return null
  return (
    <div aria-hidden="true" className={cx('pointer-events-none absolute bottom-full flex items-end gap-1', className)}>
      <Pumpkin className="w-7 drop-shadow-[0_0_8px_rgb(255_140_30/0.45)]" />
      <Pumpkin className="w-5 drop-shadow-[0_0_6px_rgb(255_140_30/0.4)]" />
      <Pumpkin className="ml-3 w-6 drop-shadow-[0_0_8px_rgb(255_140_30/0.45)]" />
    </div>
  )
}
