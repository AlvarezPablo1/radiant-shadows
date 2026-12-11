import { cx } from '../../../../shared/lib/cx'
import { IS_MALVINAS, PATRIA } from '../../../lib/season'
import { CockadeIcon } from './Cockade'
import { IslandsIcon } from './Malvinas'
import { tr } from '../../../../shared/i18n/tr'

/** Saludo de la fecha patria arriba del título del héroe (por ejemplo "25 de Mayo · Revolución de Mayo"), con la escarapela */
export function PatriaGreeting({ className }: { className?: string }) {
  if (!PATRIA) return null
  // el 2 de abril: más sobrio, oscuro, con las islas y "Las Malvinas son argentinas"
  if (IS_MALVINAS)
    return (
      <div className={cx('relative mb-5 flex flex-col items-center gap-2 text-center max-md:max-w-130', className)}>
        <p className="flex items-center gap-3 rounded-2xl border border-white/15 bg-black/45 py-2 pr-4 pl-3 text-left text-[13px] leading-snug text-[#d8dbe2] backdrop-blur-sm md:whitespace-nowrap max-md:text-[12px]">
          <IslandsIcon className="w-14 shrink-0 max-md:w-12" />
          <span>
            <b className="font-semibold text-white">{tr(PATRIA.date)}</b> · {tr(PATRIA.title)}
          </span>
        </p>
        <p className="font-display text-[13px] tracking-[0.28em] text-[#9fc9ee] uppercase">{tr('Las Malvinas son argentinas')}</p>
      </div>
    )
  return (
    <p className={cx('relative mb-4 inline-flex items-center gap-2.5 rounded-full border border-[#74acdf]/45 bg-[#74acdf]/12 py-1.5 pr-4 pl-1.5 text-[13px] text-[#d6ebfb] backdrop-blur-sm max-md:text-[12px]', className)}>
      <CockadeIcon className="size-6" />
      <span>
        <b className="font-semibold text-white">{tr(PATRIA.date)}</b> · {tr(PATRIA.title)}
      </span>
    </p>
  )
}
