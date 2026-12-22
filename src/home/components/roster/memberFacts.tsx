import type { ReactNode } from 'react'
import { roleLabel, type Member } from '../../../shared/content/rosters'
import { countryFlag } from '../../../shared/content/countries'
import { rankIcon } from '../../../shared/content/ranks'
import { pick, tr, trRank } from '../../../shared/i18n/tr'

/** el rol tal como se muestra ("Duelista", "6to player · Duelista"), o "Jugador" si no tiene */
export const memberRole = (m: Member) => (m.role ? roleLabel(m, tr) : tr('Jugador'))

/** los datos de la ficha: rango (con su ícono; si no tiene, no va: el del coach es opcional), nacionalidad y edad */
export function memberFacts(member: Member, showRank = true): [string, ReactNode][] {
  const icon = rankIcon(member.rank)
  const rank = (
    <span className="inline-flex items-center gap-1.5">
      {icon && <img loading="lazy" decoding="async" src={icon} alt="" className="size-5" />}
      {member.rank && trRank(member.rank)}
    </span>
  )
  return [
    ...(showRank && member.rank ? [[tr('Rango'), rank] as [string, ReactNode]] : []),
    [tr('Nacionalidad'), member.nationality ? `${member.flag || countryFlag(member.nationality)} ${tr(member.nationality)}`.trim() : '—'],
    [tr('Edad'), member.age ? `${member.age} ${pick('años', 'years')}` : '—'],
  ]
}
