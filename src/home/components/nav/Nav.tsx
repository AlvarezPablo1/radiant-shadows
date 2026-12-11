import { Fragment, type MouseEvent } from 'react'
import { cx } from '../../../shared/lib/cx'
import { useScrolled } from '../../../shared/lib/hooks'
import { CONTACT_PATH, isActive } from '../../lib/route'
import { TEAM_BRAND, type Team } from '../../data/teams'
import type { Page } from '../../types'
import { NavDropdown } from './NavDropdown'
import { TopBar } from './TopBar'
import { Garland } from '../seasons/xmas/Garland'
import { SantaHat } from '../seasons/xmas/SantaHat'
import { PartyHat } from '../seasons/newyear/PartyHat'
import { ContactDecor } from '../seasons/ContactDecor'
import { Streamers } from '../seasons/newyear/Streamers'
import { WitchHat } from '../seasons/halloween/WitchHat'
import { Spiders } from '../seasons/halloween/Spiders'
import { BunnyEars } from '../seasons/easter/BunnyEars'
import { EggGarland } from '../seasons/easter/EggGarland'
import { Bunting } from '../seasons/patria/Bunting'
import { Cockade } from '../seasons/patria/Cockade'
import { navCta, navLink, navLinkActive } from './navStyles'
import { LangToggle } from './LangToggle'
import { tr } from '../../../shared/i18n/tr'

interface Props {
  sections: Page[]
  page: Page
  /** equipo activo: define el logo del centro (RS o GC) */
  team: Team
  ready: boolean
  menuOpen: boolean
  onToggleMenu: () => void
  onContact: () => void
}

/** Barra superior: redes arriba, links a los lados del logo, y la hamburguesa en celular */
export function Nav({ sections, page, team, ready, menuOpen, onToggleMenu, onContact }: Props) {
  const scrolled = useScrolled()

  const renderLink = (s: Page) => {
    if (s.children) return <NavDropdown key={s.path} section={s} page={page} active={isActive(s, page)} />
    if (s.path === CONTACT_PATH) {
      const open = (e: MouseEvent) => {
        e.preventDefault()
        onContact()
      }
      return (
        <Fragment key={s.path}>
          {/* antes de Contactanos: cambiar el idioma de la web (empuja a los dos al borde derecho) */}
          <LangToggle className="ml-auto" />
          <a href={s.path} onClick={open} className={cx(navCta, 'relative isolate')}>
          {/* en diciembre, envuelto como un regalo; en año nuevo, dorado */}
          <ContactDecor at="12px" />
          {tr(s.label)}
          </a>
        </Fragment>
      )
    }
    return (
      <a key={s.path} href={s.path} aria-current={s === page ? 'page' : undefined} className={cx(navLink, s === page && navLinkActive)}>
        {tr(s.label)}
      </a>
    )
  }

  const side = 'flex items-center gap-8.5 max-lg:gap-5.5 max-md:hidden'

  return (
    <header
      className={cx(
        'fixed inset-x-0 top-0 z-20 border-b transition-[opacity,translate,background-color,border-color] duration-700 ease-out-soft',
        scrolled || menuOpen ? 'border-violet-hi/18 bg-night/80 backdrop-blur-md' : 'border-transparent',
        ready ? 'translate-y-0 opacity-100' : '-translate-y-3 opacity-0',
      )}
    >
      {/* en diciembre, una guirnalda de luces cuelga debajo del nav (menos curvas en celular);
          va primero para que el desplegable de "Nuestro equipo" quede por encima */}
      <Garland swags={9} className="top-full max-md:hidden" />
      <Garland swags={4} sag={12} className="top-full md:hidden" />
      {/* en año nuevo, serpentinas en el mismo lugar */}
      <Streamers swags={9} className="top-full max-md:hidden" />
      <Streamers swags={4} className="top-full md:hidden" />
      {/* en Halloween, arañitas colgando */}
      <Spiders className="top-full max-md:hidden" />
      <Spiders spiders={[{ x: 22, len: 40 }, { x: 74, len: 56 }]} className="top-full md:hidden" />
      {/* en Pascuas, una guirnalda de huevitos pintados */}
      <EggGarland swags={9} className="top-full max-md:hidden" />
      <EggGarland swags={4} sag={10} className="top-full md:hidden" />
      {/* en las fechas patrias, banderines celestes y blancos */}
      <Bunting swags={8} className="top-full max-md:hidden" />
      <Bunting swags={3} flags={4} className="top-full md:hidden" />
      <TopBar />
      <nav
        aria-label={tr('Principal')}
        className="mx-auto grid h-(--nav-h) max-w-page grid-cols-[1fr_auto_1fr] items-center gap-10 px-16 max-lg:gap-6 max-lg:px-10 max-md:grid-cols-[44px_1fr_44px] max-md:px-4"
      >
        <div className={cx(side, 'justify-end')}>{sections.slice(0, 3).map(renderLink)}</div>

        <a href="/" aria-label={tr('Radiant Shadows — inicio')} className="group grid place-items-center max-md:col-start-2">
          {/* el logo y (en diciembre) su gorrito giran juntos al pasar el mouse */}
          <span className="relative isolate transition-[rotate,scale] duration-250 group-hover:scale-106 group-hover:-rotate-8">
            <img
              src={TEAM_BRAND[team].logo}
              alt=""
              className="size-14.5 drop-shadow-[0_0_14px_rgb(142_68_255/0.6)] transition-[filter] duration-250 group-hover:drop-shadow-[0_0_22px_rgb(142_68_255/0.9)] max-md:size-12"
            />
            {/* el gorrito cubre la parte de arriba a la izquierda del logo (no la cabeza del dragón) */}
            <SantaHat className="-top-5 -left-2.5 w-13 -rotate-30 max-md:-top-3.5 max-md:-left-1 max-md:w-11" />
            {/* en año nuevo, gorrito de cotillón en el mismo lado */}
            <PartyHat className="-top-5 -left-4.5 w-12 -rotate-40 max-md:-top-4 max-md:-left-3 max-md:w-10" />
            {/* en Halloween, sombrero de bruja en el mismo lado */}
            <WitchHat className="-top-5.5 -left-3 w-13 -rotate-25 max-md:-top-4 max-md:-left-2 max-md:w-11" />
            {/* en Pascuas, orejas de conejo asomando por detrás */}
            <BunnyEars className="-top-6 left-1/2 w-12 -translate-x-1/2 max-md:-top-5 max-md:w-10" />
            {/* en las fechas patrias, escarapela prendida arriba a la izquierda */}
            <Cockade className="-top-2.5 -left-2.5 w-8.5 max-md:-top-2 max-md:-left-2 max-md:w-7" />
          </span>
        </a>

        <div className={cx(side, 'justify-start')}>{sections.slice(3).map(renderLink)}</div>

        <button
          onClick={onToggleMenu}
          aria-label={tr(menuOpen ? 'Cerrar menú' : 'Abrir menú')}
          aria-expanded={menuOpen}
          aria-controls="menu"
          className="hidden size-11 cursor-pointer place-content-center gap-1.75 rounded-[10px] max-md:col-start-3 max-md:grid"
        >
          <span className={cx('block h-0.5 w-6 rounded-xs bg-fg transition-transform duration-250', menuOpen && 'translate-y-[4.5px] rotate-45')} />
          <span className={cx('block h-0.5 w-6 rounded-xs bg-fg transition-transform duration-250', menuOpen && 'translate-y-[-4.5px] -rotate-45')} />
        </button>
      </nav>
    </header>
  )
}
