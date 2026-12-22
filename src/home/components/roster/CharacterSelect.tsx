import { useState } from 'react'
import type { Member } from '../../../shared/content/rosters'
import { cx } from '../../../shared/lib/cx'
import { memberFacts, memberRole } from './memberFacts'
import { TrackerLink } from './TrackerLink'
import { Silhouette } from './Silhouette'

interface Props {
  members: Member[]
  label: string
  className?: string
}

/**
 * Como la pantalla de elegir personaje: el jugador elegido grande a la izquierda, a la derecha su nombre,
 * rol y datos, y abajo las miniaturas de todos para cambiar (al pasar el mouse o al tocar).
 */
export function CharacterSelect({ members, label, className }: Props) {
  const [current, setCurrent] = useState(0)
  const m = members[Math.min(current, members.length - 1)]
  return (
    <section aria-label={label} className={cx('mx-auto grid w-full max-w-6xl grid-cols-[1fr_1.15fr] items-end gap-10 px-[4vw] max-md:grid-cols-1 max-md:gap-6', className)}>
      {/* foto grande: cambia con un fundido */}
      <div className="relative h-[min(64vh,600px)] min-h-96 overflow-hidden max-md:h-[50vh] max-md:min-h-72">
        <span aria-hidden="true" className="absolute inset-x-[10%] bottom-0 h-3/4 rounded-full bg-[radial-gradient(ellipse_at_50%_70%,rgb(142_68_255/0.4),transparent_70%)]" />
        {m.photo ? (
          <img
            key={m.name}
            src={m.photo}
            alt=""
            draggable={false}
            style={{ height: `${(m.photoScale ?? 1) * 100}%` }}
            className="absolute top-0 left-1/2 w-auto max-w-none -translate-x-1/2 animate-pop-in object-contain object-top select-none mask-b-from-70% mask-b-to-100%"
          />
        ) : (
          <Silhouette key={m.name} className="absolute bottom-0 left-1/2 aspect-[200/260] h-[85%] w-auto -translate-x-1/2 animate-fade-in mask-b-from-70% mask-b-to-100%" />
        )}
      </div>

      <div className="flex flex-col pb-2">
        <div key={m.name} aria-live="polite" className="animate-fade-in">
          <h2 className="font-brand-title text-[clamp(40px,6vw,84px)] leading-none text-white">{m.name.toUpperCase()}</h2>
          <span className="mt-5 inline-block rounded-full bg-cta px-5 pt-2 pb-1.5 font-display text-[clamp(18px,1.6vw,24px)] tracking-[0.16em] text-white shadow-[0_0_18px_rgb(142_68_255/0.65)]">
            {memberRole(m).toUpperCase()}
          </span>
          <dl className="mt-5 flex flex-col">
            {memberFacts(m).map(([label, value]) => (
              <div key={label} className="flex items-center justify-between gap-4 border-b border-white/12 py-3 text-[15px]">
                <dt className="text-muted">{label}</dt>
                <dd className="font-semibold text-fg">{value}</dd>
              </div>
            ))}
          </dl>
          {m.tracker && <TrackerLink url={m.tracker} name={m.name} className="mt-4 w-48" />}
        </div>

        <Thumbs members={members} current={current} onPick={setCurrent} />
      </div>
    </section>
  )
}

/** las miniaturas para elegir jugador */
function Thumbs({ members, current, onPick }: { members: Member[]; current: number; onPick: (i: number) => void }) {
  return (
    <ul className="mt-10 grid grid-cols-[repeat(auto-fit,minmax(0,1fr))] gap-3 max-md:mt-6 max-md:gap-2">
      {members.map((p, i) => (
        <li key={p.name + p.role}>
          <button
            type="button"
            aria-pressed={i === current}
            onPointerEnter={(e) => e.pointerType === 'mouse' && onPick(i)}
            onFocus={() => onPick(i)}
            onClick={() => onPick(i)}
            className="group flex w-full cursor-pointer flex-col items-center gap-2 outline-none"
          >
            <span
              className={cx(
                'relative block aspect-[4/5] w-full overflow-hidden rounded-xl border bg-[linear-gradient(to_bottom,rgb(122_40_226/0.35),rgb(0_0_16/0.6))] transition-[border-color,box-shadow,translate] duration-200',
                i === current
                  ? '-translate-y-1 border-violet-hi shadow-[0_0_18px_rgb(142_68_255/0.6)]'
                  : 'border-white/12 group-hover:border-violet-hi/60 group-focus-visible:border-violet-hi/60',
              )}
            >
              {p.photo ? (
                <img loading="lazy" decoding="async" src={p.photo} alt="" draggable={false} className="absolute top-[6%] left-1/2 h-[160%] w-auto max-w-none -translate-x-1/2 object-contain object-top select-none" />
              ) : (
                <Silhouette className="absolute top-[10%] left-1/2 aspect-[200/260] h-[110%] w-auto -translate-x-1/2" />
              )}
            </span>
            <span className={cx('font-brand-title text-[clamp(10px,0.9vw,13px)] tracking-wider transition-colors', i === current ? 'text-white' : 'text-muted')}>{p.name.toUpperCase()}</span>
          </button>
        </li>
      ))}
    </ul>
  )
}
