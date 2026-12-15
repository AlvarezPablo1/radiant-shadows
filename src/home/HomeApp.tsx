import { lazy, Suspense, useCallback, useEffect, useState } from 'react'
import { Background } from '../shared/ui/Background'
import { ContactModal } from './components/modals/ContactModal'
import { Footer } from './components/layout/Footer'
import { LegalModal } from './components/modals/LegalModal'
import { CELEBRATE_ON_ENTRY } from './components/seasons/newyear/celebration'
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

const Confetti = lazy(() => import('./components/seasons/newyear/Confetti').then(({ Confetti }) => ({ default: Confetti })))
const NewYearBurst = lazy(() => import('./components/seasons/newyear/NewYearBurst').then(({ NewYearBurst }) => ({ default: NewYearBurst })))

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
    if (path.startsWith('/noticias/')) return
    const contact = contactOpen && path === CONTACT_PATH
    document.title = contact ? tr('Contactanos') + ' · Radiant Shadows' : isHome ? tr('Radiant Shadows · Esports de Valorant') : `${tr(page.label)} · Radiant Shadows`
  }, [lang, contactOpen])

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
      <a href="#contenido" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-100 focus:rounded-lg focus:bg-night focus:p-4">
        {lang === 'es' ? 'Saltar al contenido' : 'Skip to content'}
      </a>
      <Background year={year} snow={IS_CHRISTMAS} />
      <Nav sections={SECTIONS} page={page} team={team} ready={ready} menuOpen={menuOpen} onToggleMenu={() => setMenuOpen((o) => !o)} onContact={openContact} />
      {menuOpen && <MobileMenu sections={SECTIONS} page={page} onContact={openContact} />}
      <div id="contenido" tabIndex={-1} className="outline-none" inert={menuOpen}>
        <Suspense fallback={<p role="status" className="grid min-h-svh place-items-center">…</p>}>
          <PageView page={page} isHome={isHome} ready={ready} onContact={openContact} team={team} />
        </Suspense>
      </div>
      <Footer onLegal={setLegal} home={isHome} />
      <ContactModal open={contactOpen} onClose={closeContact} onPrivacy={() => setLegal(LEGAL_DOCS.find((d) => d.id === 'privacidad')!)} />
      <LegalModal doc={legal} onClose={() => setLegal(null)} />
      <PageTransition active={leaving} />
      {/* la primera semana del año, al entrar: confeti y "¡Felices <año>!" con un fuego artificial */}
      {CELEBRATE_ON_ENTRY && <Suspense fallback={null}><Confetti /><NewYearBurst ready={ready} /></Suspense>}
      {/* en Navidad, Halloween y Pascuas, la búsqueda del inicio (regalitos, calabacitas o huevitos) */}
      {isHome && <TreasureHunt />}
    </>
  )
}
