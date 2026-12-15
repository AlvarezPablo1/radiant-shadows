import { SOCIALS } from '../../data/socials'
import { Reveal } from '../ui/Reveal'
import { SectionHeading } from '../ui/SectionHeading'
import { SocialIcon } from '../socials/SocialIcon'
import { SnowCap } from '../seasons/xmas/SnowCap'
import { Cobweb } from '../seasons/halloween/Cobweb'
import { PeekBunny } from '../seasons/easter/PeekBunny'
import { HiddenTreat } from '../seasons/hunt/HiddenTreat'
import { tr } from '../../../shared/i18n/tr'

/** Franja de redes: Twitch destacado (los partidos en vivo) y el resto de las redes al lado */
export function FollowBand() {
  const twitch = SOCIALS.find((s) => s.name === 'Twitch')!
  const others = SOCIALS.filter((s) => s !== twitch)
  return (
    <Reveal label={tr('Seguinos')} className="relative px-16 max-lg:px-10 max-md:px-4">
      <SectionHeading kicker={tr('Comunidad')} title={tr('SEGUINOS')} />
      <div className="mt-10 grid grid-cols-[1.4fr_1fr] gap-5 max-md:grid-cols-1">
        <div className="relative">
          {/* en diciembre, nieve arriba (acompaña a la tarjeta cuando sube) */}
          <SnowCap bumps={7} height={26} seed={31} span={0.5} className="inset-x-4 transition-transform duration-200 [div:hover>&]:-translate-y-1" />
          <Cobweb corner="right" size={84} className="transition-transform duration-200 [div:hover>&]:-translate-y-1" />
          <PeekBunny className="right-28 transition-transform duration-200 [div:hover>&]:-translate-y-1" />
          <a
            href={twitch.url}
            target="_blank"
            rel="noopener noreferrer"
            className="group relative flex h-full min-h-56 flex-col justify-between overflow-hidden rounded-3xl border border-[#9146ff]/50 bg-[linear-gradient(130deg,#9146ff_0%,#4b1fa3_55%,#1a0838)] p-9 transition-[translate,box-shadow] duration-200 hover:-translate-y-1 hover:shadow-[0_24px_60px_-20px_#9146ff] max-md:p-7"
          >
            <SocialIcon icon={twitch.icon} className="absolute -right-6 -bottom-8 size-56 text-white/10 transition-transform duration-300 group-hover:scale-105" />
            <SocialIcon icon={twitch.icon} className="relative size-10 text-white" />
            <span className="relative">
              <span className="block font-display text-[clamp(36px,4vw,56px)] leading-none tracking-[0.03em] text-white">{tr('MIRÁ LOS PARTIDOS EN VIVO')}</span>
              <span className="mt-2 block text-[15px] text-white/80">twitch.tv/{twitch.handle} · {tr('Seguir en Twitch →')}</span>
            </span>
          </a>
        </div>

        <ul className="grid min-w-0 grid-cols-1 gap-5">
          {others.map((s) => (
            <li key={s.name}>
              <a
                href={s.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-full items-center gap-5 max-sm:gap-3 max-sm:p-4 rounded-3xl border border-violet-hi/25 bg-night/55 p-7 backdrop-blur-md transition-[border-color,translate] duration-200 hover:-translate-y-1 hover:border-violet-hi/70"
              >
                <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-violet/25 text-white">
                  <SocialIcon icon={s.icon} className="size-6" />
                </span>
                <span className="min-w-0 wrap-anywhere">
                  <span className="block font-display text-[30px] max-sm:text-[24px] leading-none tracking-[0.04em] text-white">{s.name.toUpperCase()}</span>
                  <span className="mt-1 block text-sm text-muted">{s.handle}</span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
      <HiddenTreat id="redes" look={4} className="-bottom-11 right-[4%]" />
    </Reveal>
  )
}
