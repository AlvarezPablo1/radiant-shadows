import type { ReactNode } from 'react'
import { IS_CHRISTMAS, IS_EASTER, IS_HALLOWEEN } from '../../../lib/season'
import { Egg } from '../easter/Egg'
import { Gift } from '../xmas/Gift'
import { Pumpkin } from '../halloween/Pumpkins'

/** Lo que se busca en cada época: el dibujo de cada cosa escondida, el del aviso y los textos */
export interface HuntSeason {
  /** se recuerda por separado en cada época que ya se vio el aviso */
  key: string
  greeting: string
  /** en plural: "huevitos", "regalitos", "calabacitas" */
  things: string
  /** para el contador: "huevos", "regalos", "calabazas" */
  short: string
  /** femenino (calabacitas): "las encontrás todas" en vez de "los encontrás todos" */
  feminine?: boolean
  /** cómo se llama una cosa escondida (para lectores de pantalla) */
  label: string
  item: (look: number, className: string) => ReactNode
  icon: ReactNode
}

const ICON = 'w-10 shrink-0'

export const HUNT: HuntSeason | null = IS_EASTER
  ? {
      key: 'pascuas',
      greeting: '¡FELICES PASCUAS!',
      things: 'huevitos',
      short: 'huevos',
      label: 'Huevo de Pascua escondido',
      item: (look, className) => <Egg look={look} className={className} />,
      // el mismo huevito que hay que buscar (no el huevo de dragón del héroe, para que no se confundan)
      icon: <Egg look={0} className="w-8 shrink-0 -rotate-12" />,
    }
  : IS_CHRISTMAS
    ? {
        key: 'navidad',
        greeting: '¡FELIZ NAVIDAD!',
        things: 'regalitos',
        short: 'regalos',
        label: 'Regalo escondido',
        item: (look, className) => <Gift look={look} className={className} />,
        icon: <Gift look={0} className={ICON} />,
      }
    : IS_HALLOWEEN
      ? {
          key: 'halloween',
          greeting: '¡FELIZ HALLOWEEN!',
          things: 'calabacitas',
          short: 'calabazas',
          feminine: true,
          label: 'Calabaza escondida',
          item: (_, className) => <Pumpkin className={className} />,
          icon: <Pumpkin className={ICON} />,
        }
      : null

/** cómo se despide al juntar todos */
export const FAREWELL: Record<string, string> = {
  pascuas: '¡Felices Pascuas de parte de Radiant Shadows!',
  navidad: '¡Feliz Navidad de parte de Radiant Shadows!',
  halloween: '¡Feliz Halloween de parte de Radiant Shadows!',
}
