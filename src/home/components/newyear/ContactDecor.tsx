import { GiftWrap } from '../xmas/GiftWrap'
import { GoldShine } from './GoldShine'

/**
 * Adorno de los botones "Contactanos" según la época: envuelto como regalo en Navidad, dorado en año nuevo
 * (cada uno se muestra sólo en sus fechas). `at`: dónde va la cinta del regalo.
 */
export function ContactDecor({ at }: { at?: string }) {
  return (
    <>
      <GiftWrap at={at} />
      <GoldShine />
    </>
  )
}
