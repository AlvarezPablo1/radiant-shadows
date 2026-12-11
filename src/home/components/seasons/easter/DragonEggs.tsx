import { useId } from 'react'
import { cx } from '../../../../shared/lib/cx'
import { IS_EASTER } from '../../../lib/season'

const SHELL = 'M30 2 C 15 2, 3 30, 3 48 C 3 66, 15 76, 30 76 C 45 76, 57 66, 57 48 C 57 30, 45 2, 30 2 Z'

/**
 * Huevo de dragón de obsidiana: cáscara negra con placas en punta y grietas que brillan de violeta a dorado,
 * como si estuviera por nacer (el brillo de las grietas late).
 */
export function DragonEgg({ className }: { className?: string }) {
  const id = useId()
  return (
    <svg viewBox="0 0 60 78" className={cx('block overflow-visible', className)}>
      <defs>
        <radialGradient id={`${id}shell`} cx="34%" cy="30%" r="75%">
          <stop offset="0" stopColor="#3a2a52" />
          <stop offset="0.5" stopColor="#140d20" />
          <stop offset="1" stopColor="#05030a" />
        </radialGradient>
        <linearGradient id={`${id}crack`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#d9a6ff" />
          <stop offset="0.6" stopColor="#ffb347" />
          <stop offset="1" stopColor="#ffe08a" />
        </linearGradient>
        <clipPath id={`${id}clip`}>
          <path d={SHELL} />
        </clipPath>
      </defs>
      <path d={SHELL} fill={`url(#${id}shell)`} />
      <g clipPath={`url(#${id}clip)`} fill="none" stroke="#7d5cb0" strokeOpacity="0.4" strokeWidth="0.9">
        {/* placas en punta, en filas */}
        {[14, 26, 38, 50, 62].map((y, r) =>
          Array.from({ length: 6 }, (_, i) => {
            const x = i * 12 - (r % 2) * 6
            return <path key={`${r}-${i}`} d={`M${x} ${y} L ${x + 6} ${y - 9} L ${x + 12} ${y}`} />
          }),
        )}
      </g>
      {/* grietas que brillan */}
      <g className="animate-egg-glow" opacity="0.55">
        <path d="M31 6 L 27 18 L 33 27 L 26 39 L 31 48 M33 27 L 42 33 M26 39 L 17 44" fill="none" stroke={`url(#${id}crack)`} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="drop-shadow-[0_0_4px_#c77dff]" />
      </g>
      <path d="M31 6 L 27 18 L 33 27 L 26 39 L 31 48 M33 27 L 42 33 M26 39 L 17 44" fill="none" stroke="#fff3d6" strokeWidth="0.7" strokeLinecap="round" strokeLinejoin="round" />
      {/* brillo del borde, arriba a la izquierda */}
      <path d="M16 18 C 11 28, 8 38, 8 48" fill="none" stroke="#fff" strokeOpacity="0.18" strokeWidth="2" strokeLinecap="round" />
      <path d={SHELL} fill="none" stroke="#a970ff" strokeOpacity="0.45" strokeWidth="0.8" />
    </svg>
  )
}

/** el nido: ramitas oscuras en arco con brasas que titilan */
function Nest() {
  return (
    <svg viewBox="0 0 120 30" className="absolute inset-x-0 bottom-0 w-full overflow-visible">
      <ellipse cx="60" cy="20" rx="56" ry="9" fill="#ff8a1f" opacity="0.18" className="blur-md" />
      <g fill="none" stroke="#2a1a14" strokeWidth="3" strokeLinecap="round">
        <path d="M6 12 C 30 30, 90 30, 114 12" />
        <path d="M14 10 C 40 26, 80 26, 106 10" stroke="#3b2618" />
        <path d="M2 16 L 26 22 M118 16 L 94 22 M22 25 L 50 20 M98 25 L 70 20" strokeWidth="2" />
      </g>
      {[18, 38, 60, 81, 101].map((x, i) => (
        <circle key={x} cx={x} cy={21 + (i % 2) * 3} r="1.6" fill="#ffb347" className="animate-twinkle" style={{ animationDelay: `${i * 0.3}s` }} />
      ))}
    </svg>
  )
}

/** Dos huevos de dragón juntos sobre su nido, que se mecen apenas; con chispitas que suben */
function Clutch({ className, delay = 0 }: { className?: string; delay?: number }) {
  return (
    <div className={cx('absolute aspect-[4/3]', className)}>
      <span style={{ animationDelay: `${delay}s` }} className="absolute bottom-[15%] left-[12%] w-[46%] origin-bottom -rotate-8 animate-egg-rock">
        <DragonEgg />
      </span>
      <span style={{ animationDelay: `${delay - 1.6}s` }} className="absolute bottom-[13%] left-[44%] w-[38%] origin-bottom rotate-14 animate-egg-rock">
        <DragonEgg />
      </span>
      <Nest />
      {[22, 48, 70].map((x, i) => (
        <span key={x} style={{ left: `${x}%`, animationDelay: `${delay + i * 1.1}s` }} className="absolute bottom-[30%] size-1 animate-ember rounded-full bg-[#ffc65c] shadow-[0_0_6px_#ffb347]" />
      ))}
    </div>
  )
}

/** Huevos de dragón de a dos, a los costados del héroe (sólo en Semana Santa); quedan detrás de los textos */
export function DragonEggs() {
  if (!IS_EASTER) return null
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <Clutch className="top-[54%] left-[4%] w-44 max-md:top-[76%] max-md:left-1 max-md:w-24" />
      <Clutch delay={-2.4} className="top-[60%] right-[4%] w-36 -scale-x-100 max-md:hidden" />
    </div>
  )
}
