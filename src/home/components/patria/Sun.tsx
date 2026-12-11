import { SUN } from './colors'

/** Sol de Mayo: cara redonda con 16 rayos rectos y 16 ondulados, alternados */
export function Sun({ className }: { className?: string }) {
  const rays = Array.from({ length: 32 }, (_, i) => {
    const a = (i / 32) * 360
    // rectos: triángulos; ondulados: una S finita
    return i % 2 === 0 ? (
      <path key={i} d="M-1.3 -9 L 0 -15.5 L 1.3 -9 Z" transform={`rotate(${a})`} />
    ) : (
      <path key={i} d="M0 -9 C 1.4 -10.6, -1.4 -12, 0 -13.6" transform={`rotate(${a})`} fill="none" stroke={SUN} strokeWidth="0.9" strokeLinecap="round" />
    )
  })
  return (
    <svg aria-hidden="true" viewBox="-16 -16 32 32" className={className}>
      <g fill={SUN}>{rays}</g>
      <circle r="8.2" fill={SUN} />
      <circle r="8.2" fill="none" stroke="#c98a00" strokeWidth="0.7" />
    </svg>
  )
}
