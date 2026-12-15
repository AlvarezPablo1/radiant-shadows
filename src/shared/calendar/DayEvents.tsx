import { DEFAULT_TYPES, styleOf, type CalendarItem, type TypeStyles } from './types'
import { dayLabel, shortDayLabel } from './dates'
import { pick, tr } from '../i18n/tr'

interface Props {
  selected: string
  events: CalendarItem[]
  /** próximos eventos, para cuando el día elegido no tiene nada */
  upcoming: CalendarItem[]
  types?: TypeStyles
  /** agenda del admin: tocar un evento lo edita, y botón para agregar otro en ese día */
  onEdit?: (e: CalendarItem) => void
  onAdd?: () => void
}

/** Panel al costado del calendario: eventos del día elegido o, si no hay, los próximos */
export function DayEvents({ selected, events, upcoming, types = DEFAULT_TYPES, onEdit, onAdd }: Props) {
  const empty = events.length === 0
  return (
    <aside aria-live="polite" className="flex flex-col gap-4">
      <div>
        <p className="font-display text-sm tracking-[0.3em] text-lilac">{tr(empty ? 'SIN EVENTOS' : 'EVENTOS DEL DÍA')}</p>
        <h2 className="mt-1 font-display text-[34px] leading-none tracking-[0.03em] text-white">{dayLabel(selected).toUpperCase()}</h2>
      </div>

      {empty ? (
        <>
          <p className="text-sm text-muted">{tr('No hay nada programado para este día.')}</p>
          {upcoming.length > 0 && (
            <>
              <p className="mt-2 font-display text-sm tracking-[0.3em] text-lilac">{tr('PRÓXIMOS')}</p>
              <ul className="flex flex-col gap-3">
                {upcoming.map((e) => (
                  <EventCard key={e.date + e.title} event={e} showDate types={types} />
                ))}
              </ul>
            </>
          )}
        </>
      ) : (
        <ul className="flex flex-col gap-3">
          {events.map((e) => (
            <EventCard key={e.title + e.time} event={e} types={types} onEdit={onEdit} />
          ))}
        </ul>
      )}
      {onAdd && (
        <button
          type="button"
          onClick={onAdd}
          className="cursor-pointer rounded-2xl border border-dashed border-violet-hi/45 py-3 font-display text-[18px] tracking-[0.12em] text-lilac transition-colors hover:border-violet-hi hover:bg-violet/15 hover:text-white"
        >
          + AGREGAR EN ESTE DÍA
        </button>
      )}
    </aside>
  )
}

function EventCard({ event, showDate, types, onEdit }: { event: CalendarItem; showDate?: boolean; types: TypeStyles; onEdit?: (e: CalendarItem) => void }) {
  const type = styleOf(types, event.type)
  return (
    <li
      style={{ borderColor: type.color }}
      title={onEdit ? 'Tocá para editar' : undefined}
      className={'relative rounded-2xl border-l-4 bg-night/55 p-4 backdrop-blur-sm' + (onEdit ? ' cursor-pointer transition-colors hover:bg-violet/20' : '') + (event.done ? ' opacity-55 grayscale' : '')}
    >
      <div className="flex items-center justify-between gap-3 text-xs">
        <span style={{ color: type.color }} className="font-display text-[15px] tracking-[0.16em]">
          {tr(type.label).toUpperCase()}
          {event.team && <span className="text-muted"> · {event.team.toUpperCase()}</span>}
        </span>
        <span className="font-semibold text-fg">
          {showDate && <span className="text-muted">{shortDayLabel(event.date)} · </span>}
          {event.time ? `${event.time}${pick(' hs', '')}` : tr('Todo el día')}
        </span>
      </div>
      <p className={'mt-1.5 text-[16px] font-semibold text-white' + (event.done ? ' line-through decoration-2' : '')}>
        {onEdit ? <button type="button" className="cursor-pointer text-left after:absolute after:inset-0" onClick={() => onEdit(event)}>{event.title}</button> : event.title}
      </p>
      {event.status === 'live' && <p className="font-semibold text-success">{pick('EN VIVO', 'LIVE')}</p>}
      {event.status === 'finished' && <p className="font-semibold text-muted">{pick('FINALIZADO', 'FINISHED')}</p>}
      {event.done && <p className="mt-1 font-display text-[14px] tracking-[0.16em] text-success">✓ COMPLETADO</p>}
      {event.description && <p className="mt-1 text-sm text-body">{event.description}</p>}
      {event.link && (
        <a
          href={event.link}
          target="_blank"
          rel="noopener noreferrer"
          className="relative mt-2.5 inline-flex items-center gap-1.5 text-sm font-semibold text-lilac transition-colors hover:text-white"
        >
          {tr('Ver más')}
          <svg viewBox="0 0 24 24" aria-hidden="true" className="size-3.5 fill-none stroke-current stroke-[2.5]">
            <path d="M7 17 17 7M8 7h9v9" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </a>
      )}
    </li>
  )
}
