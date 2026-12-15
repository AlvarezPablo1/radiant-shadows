import { useState } from 'react'

/** premio de la búsqueda de la época: cupón de ExitLag para la primera compra */
export const COUPON = '10387814'

export function Coupon({ en }: { en: boolean }) {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(COUPON)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      /* sin portapapeles: el código queda a la vista para copiarlo a mano */
    }
  }
  return (
    <div className="mt-3">
      <p className="text-sm leading-snug text-body">{en ? 'Your prize: an ExitLag coupon for your first purchase.' : 'Tu premio: un cupón de ExitLag para tu primera compra.'}</p>
      <div className="mt-2 flex items-center gap-2">
        <code className="rounded-lg border border-dashed border-violet-hi/60 bg-violet/15 px-3 py-1.5 font-display text-[20px] leading-none tracking-[0.18em] text-white select-all">{COUPON}</code>
        <button type="button" onClick={copy} className="cursor-pointer rounded-full bg-cta px-3.5 pt-1.5 pb-1 font-display text-[15px] tracking-[0.1em] text-white transition hover:brightness-112">
          {copied ? (en ? 'COPIED!' : '¡COPIADO!') : en ? 'COPY' : 'COPIAR'}
        </button>
      </div>
    </div>
  )
}
