import { rankIcon } from '../../../shared/content/ranks'
import { ofTeam, roleLabel } from '../../../shared/content/rosters'
import { useContent } from '../../lib/useContent'
import { Reveal } from '../ui/Reveal'
import { SectionHeading } from '../ui/SectionHeading'
import { ActionButton } from '../../../shared/ui/ActionButton'
import { SnowCap } from '../seasons/xmas/SnowCap'
import { Cobweb } from '../seasons/halloween/Cobweb'
import { PeekBunny } from '../seasons/easter/PeekBunny'
import { Silhouette } from '../roster/Silhouette'
import { tr, trRank } from '../../../shared/i18n/tr'

/** lo que cambia entre el roster masculino y el de Game Changers */
const SQUADS = {
  Masculino: { kicker: 'Roster masculino', title: 'NUESTROS DRAGONES', href: '/equipo/masculino', seed: 20 },
  'Game Changers': { kicker: 'Roster Game Changers', title: 'NUESTRAS DRAGONAS', href: '/equipo/game-changers', seed: 60 },
}

/** cuántos jugadores se muestran en la vista previa */
const PREVIEW_COUNT = 3

/** Vista previa de un roster (masculino o Game Changers): fotos en fila con rol y rango, y link al equipo completo */
export function RosterPreview({ team }: { team: keyof typeof SQUADS }) {
  const squad = SQUADS[team]
  // en el inicio, sólo los primeros 3 (el resto está en "Ver equipo completo")
  const players = ofTeam(useContent().players, team).slice(0, PREVIEW_COUNT)
  // sin jugadores cargados, la sección no se muestra en el inicio
  if (players.length === 0) return null
  return (
    <Reveal label={tr(squad.kicker)} className="px-16 max-lg:px-10 max-md:px-4">
      <SectionHeading kicker={tr(squad.kicker)} title={tr(squad.title)} />
      <ul className="mt-10 grid grid-cols-[repeat(auto-fit,minmax(0,1fr))] gap-5 max-md:grid-cols-1">
        {players.map((p, i) => {
          const icon = rankIcon(p.rank)
          return (
            <li key={p.name} className="relative">
              {/* la nieve acompaña a la tarjeta cuando sube al pasar el mouse */}
              <SnowCap bumps={4} height={24} seed={squad.seed + i} span={0.5 + (i % 2) * 0.12} align={(['left', 'right', 'center'] as const)[i % 3]} className="inset-x-4 transition-transform duration-200 [li:hover>&]:-translate-y-1" />
              <Cobweb corner={i % 2 ? 'left' : 'right'} size={70} className="transition-transform duration-200 [li:hover>&]:-translate-y-1" />
              {i === 1 && <PeekBunny className="right-10 transition-transform duration-200 [li:hover>&]:-translate-y-1" />}
              <a
                href={squad.href}
                className="group relative block h-96 overflow-hidden rounded-3xl border border-violet-hi/25 bg-[linear-gradient(to_bottom,rgb(122_40_226/0.3),rgb(0_0_16/0.6))] transition-[border-color,translate] duration-200 hover:-translate-y-1 hover:border-violet-hi/70 max-md:h-80"
              >
                {p.photo ? (
                  <img loading="lazy" decoding="async"
                    src={p.photo}
                    alt=""
                    style={{ height: `${(p.photoScale ?? 1) * 100}%` }}
                    className="absolute top-4 left-1/2 w-auto max-w-none -translate-x-1/2 object-contain object-top transition-transform duration-300 group-hover:scale-104 mask-b-from-60% mask-b-to-100%"
                  />
                ) : (
                  // sin foto, la misma silueta que en la página del equipo
                  <Silhouette className="absolute top-[8%] left-1/2 aspect-[200/260] h-[72%] w-auto -translate-x-1/2 mask-b-from-60% mask-b-to-100%" />
                )}
                <span className="absolute inset-x-0 bottom-0 flex flex-col items-center px-4 pb-6 text-center">
                  <span className="font-brand-title text-[22px] text-white [text-shadow:0_2px_16px_var(--color-night)]">
                    {p.name.toUpperCase()}
                  </span>
                  <span className="mt-2 flex items-center gap-2 text-sm font-semibold text-mist">
                    {roleLabel(p, tr)}
                    {icon && <img loading="lazy" decoding="async" src={icon} alt="" className="size-5" />}
                    <span className="text-muted">{p.rank && trRank(p.rank)}</span>
                  </span>
                </span>
              </a>
            </li>
          )
        })}
      </ul>
      <div className="mt-8 text-center">
        <ActionButton href={squad.href} variant="ghost">
          {tr('VER EQUIPO COMPLETO')}
        </ActionButton>
      </div>
    </Reveal>
  )
}
