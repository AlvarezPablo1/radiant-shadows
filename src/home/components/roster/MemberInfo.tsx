import type { Member } from '../../../shared/content/rosters'
import { cx } from '../../../shared/lib/cx'
import { memberFacts, memberRole } from './memberFacts'
import { TrackerLink } from './TrackerLink'

interface Props {
  member: Member
  showRank: boolean
  open: boolean
}

/** Nombre siempre visible; al seleccionar sube la ficha con rol, rango, nacionalidad, edad y link a sus stats */
export function MemberInfo({ member, showRank, open }: Props) {
  const rows = memberFacts(member, showRank)
  return (
    <span className="absolute inset-x-0 bottom-0 flex flex-col items-center px-3 pb-5 text-center">
      <span className="font-brand-title text-[clamp(15px,1.5vw,24px)] text-white [text-shadow:0_2px_16px_var(--color-night)]">
        {member.name.toUpperCase()}
      </span>
      <span
        className={cx(
          'grid w-full max-w-72 transition-[grid-template-rows,opacity] duration-300 ease-out-soft',
          open ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0',
        )}
      >
        <span className="overflow-hidden">
          <span className="mt-2.5 inline-block rounded-full bg-cta px-4.5 pt-1.5 pb-1 font-display text-[19px] tracking-[0.16em] text-white shadow-[0_0_18px_rgb(142_68_255/0.65)]">
            {memberRole(member).toUpperCase()}
          </span>
          <span className="relative mt-3 flex flex-col gap-1.5 px-3 pt-2.5 pb-4 text-[13px]">
            {/* fondo de la ficha: se desvanece hacia abajo en vez de cortar en seco */}
            <span aria-hidden="true" className="absolute inset-0 -bottom-4 rounded-t-xl bg-night/80 backdrop-blur-sm mask-b-from-45% mask-b-to-100%" />
            {rows.map(([label, value]) => (
              // cada dato en un solo renglón (con muchos jugadores las tarjetas son angostas): si no entra, se achica y en el peor caso termina en "…"
              <span key={label} className="relative flex items-center justify-between gap-2 border-b border-white/8 pb-1.5 whitespace-nowrap last:border-0 max-xl:text-[12px]">
                <span className="shrink-0 text-muted">{label}</span>
                <span className="min-w-0 truncate font-semibold text-fg">{value}</span>
              </span>
            ))}
            {member.tracker && <TrackerLink url={member.tracker} name={member.name} focusable={open} className="mt-1.5" />}
          </span>
        </span>
      </span>
    </span>
  )
}
