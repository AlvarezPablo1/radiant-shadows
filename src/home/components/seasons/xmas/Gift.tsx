import { cx } from '../../../../shared/lib/cx'

/** colores de los regalitos: papel y cinta */
const LOOKS = [
  { paper: '#8e44ff', ribbon: '#ffc65c' },
  { paper: '#e23b5a', ribbon: '#ffffff' },
  { paper: '#2fa86a', ribbon: '#ffc65c' },
  { paper: '#ffc65c', ribbon: '#e23b5a' },
  { paper: '#f4efff', ribbon: '#8e44ff' },
]

/** Regalito con cinta y moño; `look` elige los colores */
export function Gift({ look = 0, className }: { look?: number; className?: string }) {
  const c = LOOKS[look % LOOKS.length]
  return (
    <svg viewBox="0 0 24 26" className={cx('block', className)}>
      <rect x="2" y="9" width="20" height="16" rx="1.5" fill={c.paper} />
      <rect x="1" y="6.5" width="22" height="5" rx="1.2" fill={c.paper} />
      <rect x="1" y="10.2" width="22" height="1.3" fill="#000" opacity="0.18" />
      <rect x="10.5" y="6.5" width="3" height="18.5" fill={c.ribbon} />
      <path d="M12 6.5 C 8 1, 3 2.5, 5 5.5 C 6.5 7.5, 10 7, 12 6.5 Z M12 6.5 C 16 1, 21 2.5, 19 5.5 C 17.5 7.5, 14 7, 12 6.5 Z" fill={c.ribbon} />
    </svg>
  )
}
