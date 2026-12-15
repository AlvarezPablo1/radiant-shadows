import { setLang, useLang, type Lang } from '../../../shared/i18n/lang'
import { tr } from '../../../shared/i18n/tr'
import { cx } from '../../../shared/lib/cx'

const LANGS: { id: Lang; label: string; name: string }[] = [
  { id: 'es', label: 'ES', name: 'Español' },
  { id: 'en', label: 'EN', name: 'English' },
]

/** Botón ES / EN para cambiar el idioma de la web (se recuerda para la próxima visita) */
export function LangToggle({ large, className }: { large?: boolean; className?: string }) {
  const lang = useLang()
  return (
    <div role="group" aria-label={tr('Idioma')} className={cx('flex shrink-0 items-center rounded-full border border-violet-hi/40 bg-night/50 p-0.5', className)}>
      {LANGS.map((l) => (
        <button
          key={l.id}
          type="button"
          lang={l.id}
          aria-label={l.label + ' · ' + l.name}
          aria-pressed={lang === l.id}
          onClick={() => setLang(l.id)}
          className={cx(
            'cursor-pointer rounded-full font-display tracking-[0.1em] transition-colors duration-150',
            large ? 'px-5 pt-2 pb-1.5 text-[20px]' : 'px-2 pt-1 pb-0.5 text-[13px]',
            lang === l.id ? 'bg-violet text-white shadow-[0_0_12px_rgb(142_68_255/0.55)]' : 'text-mist hover:text-white',
          )}
        >
          {l.label}
        </button>
      ))}
    </div>
  )
}
