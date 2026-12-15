import { lazy } from 'react'
import { ofTeam } from '../../../shared/content/rosters'
import { useContent } from '../../lib/useContent'
import type { Team } from '../../data/teams'
import type { Page } from '../../types'
import { Hero } from '../hero/Hero'

const CalendarPage = lazy(() => import('../calendar/CalendarPage').then(({ CalendarPage }) => ({ default: CalendarPage })))
const AboutPage = lazy(() => import('../about/AboutPage').then(({ AboutPage }) => ({ default: AboutPage })))
const AchievementsPage = lazy(() => import('../achievements/AchievementsPage').then(({ AchievementsPage }) => ({ default: AchievementsPage })))
const PeoplePage = lazy(() => import('../people/PeoplePage').then(({ PeoplePage }) => ({ default: PeoplePage })))
const RosterPage = lazy(() => import('../roster/RosterPage').then(({ RosterPage }) => ({ default: RosterPage })))
const NewsPage = lazy(() => import('../news/NewsPage').then(({ NewsPage }) => ({ default: NewsPage })))
const HomePage = lazy(() => import('../home/HomePage').then(({ HomePage }) => ({ default: HomePage })))

interface Props {
  page: Page
  isHome: boolean
  ready: boolean
  /** abre el formulario de contacto (lo usan la home y noticias) */
  onContact: () => void
  team: Team
}

/** Elige qué pantalla mostrar según la sección; las que todavía no tienen contenido muestran el héroe con "Próximamente" */
export function PageView({ page, isHome, ready, onContact, team }: Props) {
  const content = useContent()
  if (isHome) return <HomePage page={page} ready={ready} onContact={onContact} team={team} />
  const soon = <Hero page={page} ready={ready} team={team} />
  switch (page.path) {
    case '/quienes-somos':
      return <AboutPage page={page} ready={ready} />
    case '/logros':
      return <AchievementsPage page={page} ready={ready} />
    case '/noticias':
      return <NewsPage page={page} ready={ready} onContact={onContact} />
    case '/calendario':
      return <CalendarPage page={page} ready={ready} />
    // las secciones del equipo sin nadie cargado (o con todos borrados) muestran el "Próximamente"
    case '/equipo/masculino':
    case '/equipo/game-changers': {
      const squad = page.path === '/equipo/masculino' ? 'Masculino' : 'Game Changers'
      const players = ofTeam(content.players, squad)
      const staff = ofTeam(content.coaches, squad)
      if (players.length === 0 && staff.length === 0) return soon
      return <RosterPage page={page} players={players} staff={staff} ready={ready} />
    }
    case '/equipo/staff':
      return content.staff.length === 0 ? soon : <PeoplePage page={page} people={content.staff} ready={ready} />
    case '/equipo/creadores':
      return content.creators.length === 0 ? soon : <PeoplePage page={page} people={content.creators} ready={ready} />
    case '/shop':
      // la tienda: el dragón y la dragona con la camiseta del equipo
      return (
        <Hero
          page={page}
          ready={ready}
          team={team}
          art={<img src="/brand/mascots/tienda.webp" alt="" className="relative w-[min(calc(100%+7rem),900px)] max-w-none animate-float drop-shadow-[0_0_40px_rgb(122_40_226/0.55)] max-md:w-[min(86vw,400px)]" />}
        />
      )
    default:
      return soon
  }
}
