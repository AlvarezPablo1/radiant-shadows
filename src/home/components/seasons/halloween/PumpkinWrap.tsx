import { IS_HALLOWEEN } from '../../../lib/season'

/**
 * "Contactanos" como calabaza (sólo en la semana de Halloween): naranja con gajos, un tallito arriba y la carita tallada al costado.
 * El botón tiene que ser `relative isolate` (así queda arriba de su fondo pero debajo del texto). `at`: dónde va la carita.
 */
export function PumpkinWrap({ at = '22%' }: { at?: string }) {
  if (!IS_HALLOWEEN) return null
  return (
    <>
      <span aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden rounded-[inherit]">
        {/* la cáscara naranja con gajos (sombras verticales suaves) */}
        <span className="absolute inset-0 bg-[linear-gradient(180deg,#ff8f2b,#d9590b)]" />
        <span className="absolute inset-0 bg-[repeating-linear-gradient(90deg,rgb(120_40_0/0)_0_18px,rgb(120_40_0/0.22)_24px,rgb(120_40_0/0)_30px)]" />
        {/* la carita tallada, iluminada desde adentro */}
        <svg viewBox="0 0 20 16" style={{ left: at }} className="absolute top-1/2 w-3.5 -translate-x-1/2 -translate-y-1/2 drop-shadow-[0_0_4px_#ffd36b]">
          <path d="M3 3 L 7 7 L 1 7 Z M17 3 L 19 7 L 13 7 Z" fill="#ffe08a" />
          <path d="M2 10 C 6 15, 14 15, 18 10 L 15 11.5 L 13 10.5 L 11 12 L 9 10.5 L 7 12 L 5 10.5 Z" fill="#ffe08a" />
        </svg>
      </span>
      {/* el tallito arriba */}
      <svg aria-hidden="true" viewBox="0 0 16 14" style={{ left: '50%' }} className="pointer-events-none absolute -top-2.5 z-10 w-4 -translate-x-1/2">
        <path d="M7 14 C 7 9, 8 5, 12 2" fill="none" stroke="#3f7d3a" strokeWidth="3.4" strokeLinecap="round" />
        <path d="M9 8 C 12 6, 15 7, 15 10" fill="none" stroke="#5fa04f" strokeWidth="1.4" strokeLinecap="round" />
      </svg>
    </>
  )
}
