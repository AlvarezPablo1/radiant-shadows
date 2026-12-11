import { cx } from '../../../shared/lib/cx'
import { PATRIA } from '../../lib/season'
import { CockadeIcon } from './Cockade'

/** Saludo de la fecha patria arriba del título del héroe (por ejemplo "25 de Mayo · Revolución de Mayo"), con la escarapela */
export function PatriaGreeting({ className }: { className?: string }) {
  if (!PATRIA) return null
  return (
    <p className={cx('relative mb-4 inline-flex items-center gap-2.5 rounded-full border border-[#74acdf]/45 bg-[#74acdf]/12 py-1.5 pr-4 pl-1.5 text-[13px] text-[#d6ebfb] backdrop-blur-sm max-md:text-[12px]', className)}>
      <CockadeIcon className="size-6" />
      <span>
        <b className="font-semibold text-white">{PATRIA.date}</b> · {PATRIA.title}
      </span>
    </p>
  )
}
