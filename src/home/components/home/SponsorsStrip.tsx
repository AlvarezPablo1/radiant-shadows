import type { Sponsor } from '../../../shared/content/sponsors'
import { useContent } from '../../lib/useContent'

/** a partir de cuántos sponsors el renglón pasa a ser un carrusel que se mueve solo */
const SLIDE_FROM = 5

/** Logo de un sponsor: si tiene página, es un link (se abre en otra pestaña) */
function Logo({ s, hidden }: { s: Sponsor; hidden?: boolean }) {
  const img = <img src={s.logo} alt={hidden ? '' : s.name} loading="lazy" decoding="async" draggable={false} className="max-h-full max-w-full object-contain opacity-80 transition-opacity duration-200 group-hover/logo:opacity-100" />
  return s.url ? (
    <a href={s.url} target="_blank" rel="noopener noreferrer" tabIndex={hidden ? -1 : undefined} aria-label={hidden ? undefined : s.name} className="group/logo grid h-full w-full place-items-center">
      {img}
    </a>
  ) : (
    <span className="group/logo grid h-full w-full place-items-center">{img}</span>
  )
}

/**
 * Sponsors en el héroe, debajo de los botones: "Nos acompañan" y los logos chicos (se cargan desde /admin).
 * Con pocos quedan fijos; desde 5 pasan a un carrusel continuo que se frena al pasar el mouse
 * (y que no se mueve si el sistema pide menos animación).
 */
export function SponsorsStrip() {
  const sponsors = useContent().sponsors.filter((s) => s.logo)
  if (!sponsors.length) return null
  const slide = sponsors.length >= SLIDE_FROM

  return (
    <div aria-label="Sponsors" className="mt-12 flex w-full flex-col items-center gap-3 max-md:mt-9">
      <p className="font-display text-[13px] tracking-[0.35em] text-muted">NOS ACOMPAÑAN</p>
      {slide ? (
        <div className="group w-[min(100%,640px)] overflow-hidden mask-x-from-85% mask-x-to-100% motion-reduce:overflow-x-auto">
          <ul className="flex w-max animate-marquee group-hover:[animation-play-state:paused] motion-reduce:animate-none" style={{ animationDuration: `${sponsors.length * 5}s` }}>
            {/* la lista va dos veces seguidas para que el carrusel no tenga cortes; la copia no la leen los lectores de pantalla */}
            {[...sponsors, ...sponsors].map((s, i) => (
              <li key={i} aria-hidden={i >= sponsors.length || undefined} className="h-11 w-36 shrink-0 px-5 max-md:h-9 max-md:w-28 max-md:px-4">
                <Logo s={s} hidden={i >= sponsors.length} />
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <ul className="flex flex-wrap items-center justify-center gap-x-10 gap-y-4 max-md:gap-x-7">
          {sponsors.map((s) => (
            <li key={s.name + s.logo} className="h-11 w-32 max-md:h-9 max-md:w-28">
              <Logo s={s} />
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
