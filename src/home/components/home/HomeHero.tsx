import { lazy, Suspense, useRef, type ReactNode } from 'react'
import { cx } from '../../../shared/lib/cx'
import { Kicker } from '../../../shared/ui/Kicker'
import { enter } from '../../lib/enter'
import type { Team } from '../../data/teams'
import type { Page } from '../../types'
import { GlowText, type GlowHandle } from './GlowText'
import { HeroVideo } from './HeroVideo'
import { IS_MALVINAS, IS_EASTER, IS_HALLOWEEN, IS_NEW_YEAR, NEW_YEAR, PATRIA } from '../../lib/season'
import { HiddenTreat } from '../seasons/hunt/HiddenTreat'
import { PatriaGreeting } from '../seasons/patria/PatriaGreeting'
import { pick, tr } from '../../../shared/i18n/tr'

const Fireworks = lazy(() => import('../seasons/newyear/Fireworks').then(({ Fireworks }) => ({ default: Fireworks })))
const Bats = lazy(() => import('../seasons/halloween/Bats').then(({ Bats }) => ({ default: Bats })))
const Fog = lazy(() => import('../seasons/halloween/Fog').then(({ Fog }) => ({ default: Fog })))
const DragonEggs = lazy(() => import('../seasons/easter/DragonEggs').then(({ DragonEggs }) => ({ default: DragonEggs })))
const MalvinasBackdrop = lazy(() => import('../seasons/patria/Malvinas').then(({ MalvinasBackdrop }) => ({ default: MalvinasBackdrop })))

/**
 * Héroe de la home: todo centrado sobre el video del dragón.
 * "RADIANT SHADOWS" ocupa todo el ancho en una línea; en pantallas más chicas pasa a dos.
 */
export function HomeHero({ page, ready, actions, team }: { page: Page; ready: boolean; actions: ReactNode; team?: Team }) {
  // cuando el dragón está por terminar de lanzar fuego, el título y la frase se encienden un momento (sin volver a pintar React)
  const radiant = useRef<GlowHandle>(null)
  const shadows = useRef<GlowHandle>(null)
  const fire = useRef<GlowHandle>(null)
  const flash = () => [radiant, shadows, fire].forEach((r) => r.current?.flash())
  return (
    <section className="relative z-2 flex min-h-svh flex-col items-center justify-center px-6 pt-[calc(var(--header-h)+40px+16vh)] pb-16 text-center max-md:px-4 max-md:pt-[calc(var(--header-h)+24px)] max-md:pb-14">
      <HeroVideo team={team} onNearEnd={flash} />
      {/* la primera semana del año, fuegos artificiales detrás de los textos */}
      {IS_NEW_YEAR && <Suspense fallback={null}><Fireworks /></Suspense>}
      {/* en Halloween, murciélagos que cruzan y niebla abajo */}
      {IS_HALLOWEEN && <Suspense fallback={null}><Bats /></Suspense>}
      {IS_HALLOWEEN && <Suspense fallback={null}><Fog /></Suspense>}
      {/* en Pascuas, huevos de dragón flotando a los costados; y uno de los escondidos de la búsqueda de la época */}
      {IS_EASTER && <Suspense fallback={null}><DragonEggs /></Suspense>}
      {/* el 2 de abril, las islas Malvinas detrás del título */}
      {IS_MALVINAS && <Suspense fallback={null}><MalvinasBackdrop /></Suspense>}
      <HiddenTreat id="heroe" look={3} className="right-[14%] bottom-[9%] max-md:right-[4%] max-md:bottom-[4%]" />
      {/* sombra suave detrás de los textos para que se lean sobre el dragón */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_55%_45%_at_50%_55%,rgb(0_0_0/0.45),transparent_75%)]" />

      {/* en las fechas patrias, el saludo de la fecha arriba de todo */}
      <PatriaGreeting className={enter(ready, 'delay-0')} />
      <div className={cx('relative', enter(ready, 'delay-0'))}>
        <Kicker>{tr(page.kicker)}</Kicker>
      </div>
      <h1
        className={cx(
          'relative mt-5 w-full font-brand leading-[1.1] font-semibold tracking-[0.18em] whitespace-nowrap font-stretch-125% text-[clamp(26px,5.6vw,108px)] max-lg:whitespace-normal max-lg:tracking-[0.24em] max-lg:text-[clamp(30px,9vw,80px)]',
          enter(ready, 'delay-80'),
        )}
      >
        {/* sin brillo por defecto: el neón violeta se enciende y se apaga al final de cada fuego; el margen negativo compensa el espaciado que queda después de la última letra (centra bien) */}
        <GlowText
          ref={radiant}
          className="inline-block text-[#ece6f6] max-lg:block"
          // en Halloween el neón del título se enciende naranja calabaza; en las fechas patrias, celeste
          glowClassName={
            PATRIA
              ? 'text-white [text-shadow:0_0_6px_rgb(255_255_255/0.95),0_0_22px_rgb(190_225_250/0.9),0_0_60px_rgb(116_172_223/0.9),0_0_110px_rgb(70_140_210/0.7)]'
              : IS_HALLOWEEN
              ? 'text-white [text-shadow:0_0_6px_rgb(255_240_220/0.95),0_0_22px_rgb(255_170_80/0.9),0_0_60px_rgb(255_120_20/0.9),0_0_110px_rgb(230_80_0/0.7)]'
              : 'text-white [text-shadow:0_0_6px_rgb(255_255_255/0.95),0_0_22px_rgb(210_180_255/0.9),0_0_60px_rgb(142_68_255/0.9),0_0_110px_rgb(122_40_226/0.7)]'
          }
        >
          RADIANT
        </GlowText>{' '}
        <GlowText
          ref={shadows}
          className="mr-[-0.18em] inline-block text-[#9b5cff] max-lg:mr-[-0.24em] max-lg:block"
          glowClassName={
            PATRIA
              ? 'text-[#a9d4f5] [text-shadow:0_0_6px_rgb(230_244_255/0.95),0_0_24px_rgb(150_200_240/0.95),0_0_70px_rgb(116_172_223/0.95),0_0_140px_rgb(70_140_210/0.8)]'
              : IS_HALLOWEEN
              ? 'text-[#ffb15c] [text-shadow:0_0_6px_rgb(255_230_200/0.95),0_0_24px_rgb(255_150_50/0.95),0_0_70px_rgb(255_110_10/0.95),0_0_140px_rgb(220_70_0/0.8)]'
              : 'text-[#c7a4ff] [text-shadow:0_0_6px_rgb(235_220_255/0.95),0_0_24px_rgb(175_120_255/0.95),0_0_70px_rgb(142_68_255/0.95),0_0_140px_rgb(122_40_226/0.8)]'
          }
        >
          SHADOWS
        </GlowText>
      </h1>
      <div className={cx('relative', enter(ready, 'delay-160'))}>
        {/* "El fuego sigue" se enciende como si el fuego del video la prendiera (amarillo y naranja), al mismo tiempo que el título */}
        <GlowText
          ref={fire}
          className="mt-4 inline-block -rotate-5 font-script text-[clamp(20px,2.4vw,32px)] text-ember"
          glowClassName="text-[#ffd27a] [text-shadow:0_0_4px_#ffd08a,0_0_14px_#ffa23a,0_0_30px_#ff7a10,0_0_60px_#ff5200,0_0_100px_rgb(255_70_0/0.65)]"
        >
          {/* la primera semana del año: "el fuego sigue en 2027" */}
          {IS_NEW_YEAR ? `${tr(page.script)} ${pick('en', 'in')} ${NEW_YEAR}` : tr(page.script)}
        </GlowText>
      </div>
      <p className={cx('relative mt-6 max-w-150 text-[17px] leading-[1.6] text-body max-md:text-[15px]', enter(ready, 'delay-240'))}>{tr(page.text)}</p>
      <div className={cx('relative flex justify-center', enter(ready, 'delay-320'))}>{actions}</div>
    </section>
  )
}
