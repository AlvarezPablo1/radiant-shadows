import { GiftWrap } from './xmas/GiftWrap'
import { GoldShine } from './newyear/GoldShine'
import { PumpkinWrap } from './halloween/PumpkinWrap'
import { EggWrap } from './easter/EggWrap'
import { FlagWrap } from './patria/FlagWrap'

/**
 * Adorno de los botones "Contactanos" según la época: envuelto como regalo en Navidad, dorado en año nuevo, calabaza en Halloween, huevo pintado en Pascuas y celeste con el Sol de Mayo en las fechas patrias
 * (cada uno se muestra sólo en sus fechas). `at`: dónde va la cinta del regalo, la carita de la calabaza o el huevito.
 */
export function ContactDecor({ at }: { at?: string }) {
  return (
    <>
      <GiftWrap at={at} />
      <GoldShine />
      <PumpkinWrap at={at} />
      <EggWrap at={at} />
      <FlagWrap at={at} />
    </>
  )
}
