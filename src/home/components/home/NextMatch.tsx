import { EVENT_TYPES } from '../../../shared/content/events'
import { dayLabel } from '../../../shared/calendar/dates'
import { eventStart, featuredMatch } from '../../../shared/calendar/events'
import { useContent } from '../../lib/useContent'
import { useNow } from '../../../shared/lib/hooks'
import { Reveal } from '../ui/Reveal'
import { ActionButton } from '../../../shared/ui/ActionButton'
import { SnowCap } from '../seasons/xmas/SnowCap'
import { Cobweb } from '../seasons/halloween/Cobweb'
import { PeekBunny } from '../seasons/easter/PeekBunny'
import { pick, tr } from '../../../shared/i18n/tr'

/** Franja con el próximo partido y una cuenta regresiva en vivo (sale de los eventos del calendario) */
export function NextMatch() {
  const now = useNow()
  const next = featuredMatch(useContent().events, now)
  if (!next) return null
  const live = next.status === 'live'
  const heading = live ? pick('EN VIVO', 'LIVE') : tr('PRÓXIMO PARTIDO')
  const color = EVENT_TYPES[next.type].color
  const left = Math.max(0, eventStart(next).getTime() - now)
  const parts: [number, string][] = [
    [Math.floor(left / 86_400_000), tr('días')],
    [Math.floor(left / 3_600_000) % 24, tr('horas')],
    [Math.floor(left / 60_000) % 60, 'min'],
    [Math.floor(left / 1000) % 60, tr('seg')],
  ]

  return (
    <Reveal label={heading} className="relative mx-16 max-lg:mx-10 max-md:mx-4">
      <SnowCap bumps={10} height={26} seed={11} span={0.45} className="inset-x-4" />
      <Cobweb corner="right" size={84} />
      <PeekBunny className="left-12" />
      <div className="relative flex items-center justify-between gap-10 overflow-hidden rounded-3xl border border-violet-hi/30 bg-[linear-gradient(110deg,rgb(122_40_226/0.35),rgb(0_0_16/0.65)_60%)] px-12 py-10 backdrop-blur-md max-lg:flex-col max-lg:items-start max-md:items-center max-md:px-6 max-md:py-8 max-md:text-center">
        <div>
          <p className="font-display text-[15px] tracking-[0.3em] text-lilac">{heading}</p>
          <p className="mt-2 font-brand-title text-[clamp(20px,2.2vw,33px)] text-white">
            {next.opponent ? (
              <>
                RS <span className="text-muted">VS</span> {next.opponent.toUpperCase()}
              </>
            ) : (
              next.title.toUpperCase()
            )}
          </p>
          <p className="mt-3 text-[15px] text-body">
            <span style={{ color }} className="font-semibold">
              {tr(EVENT_TYPES[next.type].label)}
            </span>
            {next.team && ` · ${next.team}`}
            {next.opponent && ` · ${next.title}`}
            <br />
            {dayLabel(next.date)}
            {next.time && ` · ${next.time} ${pick('hs (ARG)', '(Argentina time)')}`}
          </p>
        </div>

        <div className="flex flex-col items-end gap-5 max-lg:items-start max-md:items-center">
          {live ? <p className="text-success">{pick('Partido en curso', 'Match in progress')}</p> : next.time ? (
            <ol aria-label={pick('Cuenta regresiva', 'Countdown')} className="flex gap-3 max-sm:gap-1.5">
              {parts.map(([value, label]) => (
                <li key={label} className="flex w-20 flex-col items-center rounded-2xl border border-white/10 bg-night/60 py-3 max-md:w-[min(16vw,4rem)]">
                  <span className="font-display text-[40px] leading-none text-white tabular-nums max-md:text-[32px]">{String(value).padStart(2, '0')}</span>
                  <span className="mt-1 text-[11px] font-semibold tracking-wider text-muted uppercase">{label}</span>
                </li>
              ))}
            </ol>
          ) : <p className="text-mist">{pick('Horario por confirmar', 'Time to be confirmed')}</p>}
          <ActionButton href={live && next.link ? next.link : '/calendario'} variant="ghost">
            {live && next.link ? pick('VER EN VIVO', 'WATCH LIVE') : tr('VER CALENDARIO')}
          </ActionButton>
        </div>
      </div>
    </Reveal>
  )
}
