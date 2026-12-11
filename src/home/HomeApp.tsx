import { useCallback, useEffect, useState } from 'react'
import { Background } from '../shared/ui/Background'
import { ContactModal } from './components/modals/ContactModal'
import { Footer } from './components/layout/Footer'
import { LegalModal } from './components/modals/LegalModal'
import { Confetti } from './components/seasons/newyear/Confetti'
import { NewYearBurst } from './components/seasons/newyear/NewYearBurst'
import { TreasureHunt } from './components/seasons/hunt/TreasureHunt'
import { MobileMenu } from './components/nav/MobileMenu'
import { PageTransition } from './components/layout/PageTransition'
import { Nav } from './components/nav/Nav'
import { PageView } from './components/layout/PageView'
import { activeTeam } from './lib/team'
import { useContent } from './lib/useContent'
import { LEGAL_DOCS, type LegalDoc } from './data/legal'
import { HOME, SECTIONS } from './data/pages'
import { useEscape, useScrollLock } from '../shared/lib/hooks'
import { useReveal } from './lib/useReveal'
import { CONTACT_PATH, normalizePath, resolvePage } from './lib/route'
import { useLinkTransition } from './lib/useLinkTransition'
import { IS_CHRISTMAS } from './lib/season'
import { useLang } from '../shared/i18n/lang'
import { tr } from '../shared/i18n/tr'

const path = normalizePath(location.pathname)
const page = resolvePage(path)
const isHome = page === HOME
const year = new Date().getFullYear()

/** Sitio público de Radiant Shadows: arma la página y maneja el menú y los modales */
export function HomeApp() {
  const ready = useReveal()
  // al cambiar de idioma se vuelve a dibujar toda la web con los textos nuevos
  const lang = useLang()
  const team = activeTeam(page, isHome, useContent().events)
  const leaving = useLinkTransition()
  const [menuOpen, setMenuOpen] = useState(false)
  // si se entró por /contacto, el formulario arranca abierto
  const [contactOpen, setContactOpen] = useState(path === CONTACT_PATH)
  const [legal, setLegal] = useState<LegalDoc | null>(null)

  const closeMenu = useCallback(() => setMenuOpen(false), [])
  useEscape(menuOpen, closeMenu)
  useScrollLock(menuOpen)

  useEffect(() => {
    document.title = isHome ? tr('Radiant Shadows · Esports de Valorant') : `${tr(page.label)} · Radiant Shadows`
  }, [lang])

  const openContact = () => {
    setMenuOpen(false)
    setContactOpen(true)
  }
  const closeContact = () => {
    setContactOpen(false)
    if (normalizePath(location.pathname) === CONTACT_PATH) history.replaceState(null, '', '/')
  }

  return (
    <>
      {/* en Navidad, nieve en vez de las brasas */}
      <Background year={year} snow={IS_CHRISTMAS} />
      <Nav sections={SECTIONS} page={page} team={team} ready={ready} menuOpen={menuOpen} onToggleMenu={() => setMenuOpen((o) => !o)} onContact={openContact} />
      {menuOpen && <MobileMenu sections={SECTIONS} page={page} onContact={openContact} />}
      <PageView page={page} isHome={isHome} ready={ready} onContact={openContact} team={team} />
      <Footer onLegal={setLegal} home={isHome} />
      <ContactModal open={contactOpen} onClose={closeContact} onPrivacy={() => setLegal(LEGAL_DOCS.find((d) => d.id === 'privacidad')!)} />
      <LegalModal doc={legal} onClose={() => setLegal(null)} />
      <PageTransition active={leaving} />
      {/* la primera semana del año, al entrar: confeti y "¡Felices <año>!" con un fuego artificial */}
      <Confetti />
      <NewYearBurst ready={ready} />
      {/* en Navidad, Halloween y Pascuas, la búsqueda del inicio (regalitos, calabacitas o huevitos) */}
      {isHome && <TreasureHunt />}
    </>
  )
}
