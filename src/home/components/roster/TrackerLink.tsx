import { pick } from '../../../shared/i18n/tr'

/** Acceso directo a sus stats en tracker.gg */
export function TrackerLink({ url, name, focusable = true, className = '' }: { url: string; name: string; focusable?: boolean; className?: string }) {
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      tabIndex={focusable ? 0 : -1}
      aria-label={pick(`Ver las stats de ${name} en tracker.gg (se abre en otra pestaña)`, `See ${name}'s stats on tracker.gg (opens in a new tab)`)}
      className={`relative flex items-center justify-center gap-2 rounded-full border border-violet-hi/60 bg-violet/20 pt-2 pb-1.5 font-display text-[16px] tracking-[0.14em] text-white transition-colors duration-150 hover:bg-violet-hi/45 ${className}`}
    >
      Valo Tracker
      <svg viewBox="0 0 24 24" aria-hidden="true" className="size-4 fill-none stroke-current stroke-[2.5]">
        <path d="M7 17 17 7M8 7h9v9" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </a>
  )
}
