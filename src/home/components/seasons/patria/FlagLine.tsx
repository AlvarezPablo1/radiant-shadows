import { cx } from '../../../../shared/lib/cx'
import { IS_MALVINAS, PATRIA } from '../../../lib/season'
import { CELESTE } from './colors'
import { Sun } from './Sun'
import { IslandsIcon } from './Malvinas'

/** La línea de arriba del footer como la bandera (fechas patrias): celeste, blanca y celeste, con el Sol de Mayo en el medio (el 2 de abril, las islas) */
export function FlagLine({ className }: { className?: string }) {
  if (!PATRIA) return null
  return (
    <div aria-hidden="true" className={cx('pointer-events-none absolute top-0 -translate-y-1/2', className)}>
      <div className="flex h-2.5 flex-col">
        <span className="flex-1" style={{ background: CELESTE }} />
        <span className="flex-1 bg-white" />
        <span className="flex-1" style={{ background: CELESTE }} />
      </div>
      {IS_MALVINAS ? (
        <span className="absolute top-1/2 left-1/2 grid size-10 -translate-1/2 place-items-center rounded-full border-2 border-white bg-[#0a0a0c]">
          <IslandsIcon className="w-7" />
        </span>
      ) : (
        <Sun className="absolute top-1/2 left-1/2 size-6 -translate-1/2 drop-shadow-[0_0_6px_rgb(246_180_14/0.6)]" />
      )}
    </div>
  )
}
