import { Fragment } from 'react'
import { LEGAL_DOCS, type LegalDoc } from '../../data/legal'
import { SOCIALS } from '../../data/socials'
import { SocialIcon } from '../socials/SocialIcon'
import { SnowCap } from '../seasons/xmas/SnowCap'
import { PumpkinRow } from '../seasons/halloween/Pumpkins'
import { EasterGrass } from '../seasons/easter/EasterGrass'
import { ToastRow } from '../seasons/newyear/Toast'
import { FlagLine } from '../seasons/patria/FlagLine'
import { HiddenTreat } from '../seasons/hunt/HiddenTreat'
import { tr } from '../../../shared/i18n/tr'

const year = new Date().getFullYear()

/** Pie de página en una sola línea: años y legales a la izquierda, redes a la derecha */
export function Footer({ onLegal, home }: { onLegal: (doc: LegalDoc) => void; home?: boolean }) {
  return (
    <footer className="relative z-2 bg-[#0a0a0c]">
      {/* en las fechas patrias, la bandera de punta a punta sobre la línea del footer */}
      <FlagLine className="inset-x-0" />
      <div className="mx-auto max-w-page px-16 max-lg:px-10 max-md:px-4">
        <div className="relative flex items-center justify-between gap-6 border-t border-white/6 py-6 text-[13px] tracking-[0.02em] max-md:flex-col-reverse max-md:py-7 max-md:text-center">
          {/* en diciembre, nieve acumulada sobre la línea */}
          <SnowCap bumps={20} height={16} seed={3} span={0.5} className="inset-x-0" />
          {/* en Halloween, calabacitas apoyadas sobre la línea */}
          <PumpkinRow className="left-6" />
          {/* en Pascuas, pastito con huevitos */}
          <EasterGrass className="left-4" />
          {/* en año nuevo, botellas y copas de champán */}
          <ToastRow className="left-6" />
          {/* en el inicio, uno de los escondidos de la búsqueda de la época */}
          {home && <HiddenTreat id="footer" look={1} className="top-1/2 right-[24%] -translate-y-1/2 max-md:top-3 max-md:right-3 max-md:translate-y-0" />}
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[#8a8a92] max-md:flex-col">
            {/* el año de cierre es siempre el actual */}
            <span>2025 - {year} Radiant Shadows</span>
            <nav aria-label={tr('Legales')} className="flex items-center gap-2.5 text-[#a5a5ad]">
              {LEGAL_DOCS.map((d, i) => (
                <Fragment key={d.id}>
                  {i > 0 && <span aria-hidden="true">·</span>}
                  <button type="button" onClick={() => onLegal(d)} className="cursor-pointer transition-colors duration-150 hover:text-white">
                    {tr(d.label)}
                  </button>
                </Fragment>
              ))}
            </nav>
          </div>

          <ul aria-label={tr('Redes sociales')} className="flex items-center gap-2">
            {SOCIALS.map((s) => (
              <li key={s.name}>
                <a
                  href={s.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${s.name}: ${s.handle} ${tr('(se abre en otra pestaña)')}`}
                  title={s.name}
                  className="grid size-10 place-items-center rounded-full border border-white/8 bg-white/3 text-[#c8c8ce] transition-colors duration-150 hover:border-white/20 hover:bg-white/8 hover:text-white"
                >
                  <SocialIcon icon={s.icon} className="size-4" />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  )
}
