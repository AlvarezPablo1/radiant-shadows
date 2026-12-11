import { IS_HALLOWEEN } from '../../../lib/season'

/**
 * Niebla violeta que se mueve despacio por la parte de abajo del héroe (sólo en la semana de Halloween).
 * Son dos capas de degradés anchos que sólo se desplazan (sin desenfoque), así no carga el sitio.
 * Se desvanece arriba y abajo, así no se ve un corte donde termina el héroe.
 */
export function Fog() {
  if (!IS_HALLOWEEN) return null
  const layer =
    'absolute bottom-0 left-0 h-full w-[200%] bg-size-[50%_100%] bg-repeat-x will-change-transform bg-[radial-gradient(ellipse_18%_40%_at_12%_55%,rgb(150_110_210/0.32),transparent_70%),radial-gradient(ellipse_22%_34%_at_37%_62%,rgb(120_80_190/0.28),transparent_70%),radial-gradient(ellipse_16%_38%_at_62%_57%,rgb(170_130_230/0.3),transparent_70%),radial-gradient(ellipse_22%_36%_at_87%_60%,rgb(120_80_190/0.28),transparent_70%)]'
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-[42%] overflow-hidden mask-y-from-60% mask-y-to-100%">
      <div className={`${layer} animate-fog`} />
      <div className={`${layer} animate-fog-slow scale-y-[-1] opacity-80`} />
    </div>
  )
}
