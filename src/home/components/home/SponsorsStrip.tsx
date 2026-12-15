import { useState } from 'react'
import type { Sponsor } from '../../../shared/content/sponsors'
import { useContent } from '../../lib/useContent'
import { pick, tr } from '../../../shared/i18n/tr'

/** a partir de cuántos sponsors el renglón pasa a ser un carrusel que se mueve solo */
const SLIDE_FROM = 5

/**
 * Logo de un sponsor: si tiene página, es un link (se abre en otra pestaña). Para que se note que se puede tocar
 * (también en celular, donde no hay mouse) lleva una flechita ↗ en la esquina; al pasar el mouse el logo se ilumina y crece un poco.
 * Todos ocupan más o menos la misma superficie (--logo × --logo): los cuadrados quedan más altos y los alargados más anchos y bajos,
 * así ninguno se ve más chico que otro. La proporción se lee al cargar la imagen.
 */
function Logo({ s, hidden }: { s: Sponsor; hidden?: boolean }) {
  const [ratio, setRatio] = useState(1)
  const k = Math.sqrt(ratio)
  const size = { width: `calc(var(--logo) * ${Math.min(k, 2.6)})`, height: `calc(var(--logo) / ${Math.max(k, 0.9)})` }
  const img = (
    <img
      src={s.logo}
      alt={hidden ? '' : s.name}
      loading="lazy"
      decoding="async"
      draggable={false}
      style={size}
      onLoad={(e) => e.currentTarget.naturalHeight && setRatio(e.currentTarget.naturalWidth / e.currentTarget.naturalHeight)}
      className="max-w-none object-contain opacity-80 transition duration-200 group-hover/logo:scale-108 group-hover/logo:opacity-100 group-hover/logo:drop-shadow-[0_0_10px_rgb(142_68_255/0.7)] group-focus-visible/logo:opacity-100"
    />
  )
  const visit = pick(`Visitar ${s.name}`, `Visit ${s.name}`)
  return s.url ? (
    <a
      href={s.url}
      target="_blank"
      rel="noopener noreferrer"
      tabIndex={hidden ? -1 : undefined}
      title={visit}
      aria-label={hidden ? undefined : `${visit} ${pick('(se abre en otra pestaña)', '(opens in a new tab)')}`}
      className="group/logo relative grid h-full place-items-center"
    >
      {img}
      <svg viewBox="0 0 24 24" aria-hidden="true" className="absolute -top-1 -right-3.5 size-3.5 fill-none stroke-lilac stroke-[2.5] opacity-70 transition duration-200 group-hover/logo:translate-x-0.5 group-hover/logo:-translate-y-0.5 group-hover/logo:opacity-100">
        <path d="M7 17 17 7M8 7h9v9" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </a>
  ) : (
    <span className="group/logo grid h-full place-items-center">{img}</span>
  )
}

/**
 * Sponsors en el héroe, debajo de los botones: "Nos acompañan" y los logos, todos del mismo tamaño a la vista (se cargan desde /admin).
 * Con pocos quedan fijos; desde 5 pasan a un carrusel continuo que se frena al pasar el mouse
 * (y que no se mueve si el sistema pide menos animación).
 */
export function SponsorsStrip() {
  const sponsors = useContent().sponsors.filter((s) => s.logo)
  if (!sponsors.length) return null
  const slide = sponsors.length >= SLIDE_FROM

  return (
    <div aria-label="Sponsors" className="mt-12 flex w-full flex-col items-center gap-3 [--logo:44px] max-md:mt-9 max-md:[--logo:36px]">
      <p className="font-display text-[13px] tracking-[0.35em] text-muted">{tr('NOS ACOMPAÑAN')}</p>
      {slide ? (
        <div className="group w-[min(100%,640px)] overflow-hidden mask-x-from-85% mask-x-to-100% motion-reduce:overflow-x-auto">
          <ul className="flex w-max animate-marquee group-hover:[animation-play-state:paused] motion-reduce:animate-none" style={{ animationDuration: `${sponsors.length * 5}s` }}>
            {/* la lista va dos veces seguidas para que el carrusel no tenga cortes; la copia no la leen los lectores de pantalla */}
            {[...sponsors, ...sponsors].map((s, i) => (
              <li key={i} aria-hidden={i >= sponsors.length || undefined} className="flex h-[calc(var(--logo)*1.15)] shrink-0 items-center px-6 max-md:px-4">
                <Logo s={s} hidden={i >= sponsors.length} />
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <ul className="flex flex-wrap items-center justify-center gap-x-10 gap-y-4 max-md:gap-x-7">
          {sponsors.map((s) => (
            <li key={s.name + s.logo} className="flex h-[calc(var(--logo)*1.15)] items-center">
              <Logo s={s} />
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
