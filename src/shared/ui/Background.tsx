import type { CSSProperties } from 'react'
import { tr } from '../i18n/tr'

/** Brasas con posiciones y tiempos al azar, calculadas una sola vez al cargar */
const EMBERS = Array.from({ length: 34 }, () => ({
  gold: Math.random() < 0.25,
  left: Math.random() * 100 + 'vw',
  top: 25 + Math.random() * 85 + 'vh',
  animationDuration: 6 + Math.random() * 8 + 's',
  animationDelay: -Math.random() * 12 + 's',
}))

/** Nieve (en lugar de las brasas, en Navidad): puntitos redondos y algunos copos de seis puntas que caen girando */
const FLAKES = Array.from({ length: 56 }, (_, i) => ({
  flake: i % 5 === 0,
  size: i % 5 === 0 ? 13 + Math.random() * 9 : 2.5 + Math.random() * 3.5,
  style: {
    left: Math.random() * 100 + 'vw',
    '--drift': (Math.random() - 0.5) * 120 + 'px',
    opacity: 0.65 + Math.random() * 0.35,
    animationDuration: 9 + Math.random() * 10 + 's',
    animationDelay: -Math.random() * 19 + 's',
  } as CSSProperties,
}))

function Snowflake({ size }: { size: number }) {
  return (
    <svg viewBox="-12 -12 24 24" width={size} height={size} className="block">
      <g stroke="#f4efff" strokeWidth="1.6" strokeLinecap="round" fill="none">
        {[0, 60, 120].map((a) => (
          <g key={a} transform={`rotate(${a})`}>
            <path d="M0 -11 V 11 M-3 -8 L 0 -5 L 3 -8 M-3 8 L 0 5 L 3 8" />
          </g>
        ))}
      </g>
    </svg>
  )
}

/**
 * Fondo de marca: hexágonos, silueta, neones, brasas, y texto lateral.
 * `snow`: en vez de las brasas que suben, nieve que cae (Navidad; la animación `snowfall` está en seasons.css de la web).
 */
export function Background({ year, snow }: { year: number; snow?: boolean }) {
  return (
    <>
      <div aria-hidden="true" className="fixed inset-0 z-0 overflow-hidden bg-brand">
        <div className="absolute inset-[-10%] bg-hex opacity-16" />
        <img
          src="/brand/logos/rs-negative-bg.webp"
          alt=""
          className="absolute top-1/2 right-[-18vh] w-[min(110vh,1100px)] max-w-none -translate-y-1/2 opacity-[0.045] tint-violet"
        />
        <Neon className="top-[30%] animate-drift" />
        <Neon className="top-[78%] animate-drift-slow" />
        {snow ? (
          <div>
            {FLAKES.map(({ flake, size, style }, i) => (
              <i
                key={i}
                style={style}
                className={'absolute -top-6 animate-snowfall ' + (flake ? 'drop-shadow-[0_0_4px_rgb(199_164_255/0.7)]' : 'rounded-full bg-[#f4efff] shadow-[0_0_6px_rgb(199_164_255/0.8)]')}
              >
                {flake ? <Snowflake size={size} /> : <span style={{ width: size, height: size }} className="block" />}
              </i>
            ))}
          </div>
        ) : (
        <div>
          {EMBERS.map(({ gold, ...style }, i) => (
            <i
              key={i}
              style={style}
              className={
                'absolute h-3 w-0.5 rotate-45 animate-rise rounded-xs opacity-0 ' +
                (gold
                  ? 'bg-[#ffd28a] shadow-[0_0_8px_var(--color-ember)]'
                  : 'bg-lilac shadow-[0_0_8px_var(--color-violet-hi)]')
              }
            />
          ))}
        </div>
        )}
        {/* velo oscuro encima de todo el fondo: lo apaga un poco para que resalte el contenido */}
        <div className="absolute inset-0 bg-night/35" />
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none fixed top-1/2 right-7.5 z-3 -translate-y-1/2 font-display text-[13px] tracking-[0.4em] whitespace-nowrap text-lilac/40 [writing-mode:vertical-rl] max-md:hidden"
      >
        RADIANT SHADOWS · VALORANT · {tr('TEMPORADA')} {year}
      </div>
    </>
  )
}

function Neon({ className }: { className: string }) {
  return <div className={'absolute left-[-10%] h-0.75 w-[120%] transform-[rotate(-7deg)] bg-[#f2e8ff] opacity-80 shadow-neon ' + className} />
}

