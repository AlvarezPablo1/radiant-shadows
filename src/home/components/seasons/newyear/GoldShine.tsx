import { IS_NEW_YEAR } from '../../../lib/season'

/**
 * Borde dorado con un destello que lo recorre (sólo la primera semana del año), para el botón de Contactanos.
 * El botón tiene que ser `relative isolate` (así queda arriba de su fondo pero debajo del texto).
 */
export function GoldShine() {
  if (!IS_NEW_YEAR) return null
  return (
    <span aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden rounded-[inherit]">
      {/* borde dorado: un degradé recortado para que sólo se vea el contorno */}
      <span
        style={{
          padding: 2,
          background: 'linear-gradient(110deg, #b8862b, #ffe3a3 30%, #ffc65c 50%, #ffe3a3 70%, #b8862b)',
          WebkitMask: 'linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0)',
          mask: 'linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0)',
        }}
        className="absolute inset-0 rounded-[inherit]"
      />
      {/* el destello que pasa de lado a lado cada tanto */}
      <span className="absolute inset-y-0 -left-1/2 w-1/3 animate-sheen bg-[linear-gradient(100deg,transparent,rgb(255_236_190/0.55),transparent)]" />
    </span>
  )
}
