import type { LegalDoc } from '../../data/legal'
import type { LegalText } from '../../data/legal/types'
import { Kicker } from '../../../shared/ui/Kicker'
import { Modal } from '../../../shared/ui/Modal'
import { tr } from '../../../shared/i18n/tr'
import { getLang } from '../../../shared/i18n/lang'

/** Modal de los textos legales del footer (términos y privacidad) */
export function LegalModal({ doc, onClose }: { doc: LegalDoc | null; onClose: () => void }) {
  return (
    <Modal open={!!doc} onClose={onClose} labelledBy="legal-title" wide className="items-start gap-3.5">
      <Kicker>Legal</Kicker>
      <h2 id="legal-title" className="-mt-1.5 pr-10 font-display text-[40px] leading-none tracking-[0.03em] max-sm:text-[32px]">
        {doc && tr(doc.title)}
      </h2>
      {doc && <LegalBody text={doc.text} />}
    </Modal>
  )
}

function LegalBody({ text }: { text: LegalText }) {
  const p = 'text-[14.5px] leading-[1.65] text-body'
  return (
    <div className="flex flex-col gap-5">
      {/* los textos legales quedan en español (rigen por la ley argentina) */}
      {getLang() === 'en' && (
        <p className="rounded-xl border border-violet-hi/30 bg-violet/15 px-4 py-3 text-[14px] text-mist">This document is only available in Spanish, the version governed by Argentine law.</p>
      )}
      <p className="text-[13px] text-muted">
        {tr('Última actualización:')} {text.updated}
      </p>
      <p className={p}>{text.intro}</p>
      {text.sections.map((s, i) => (
        <section key={s.title} className="flex flex-col gap-2">
          <h3 className="font-display text-[20px] tracking-[0.06em] text-white">
            {i + 1}. {s.title.toUpperCase()}
          </h3>
          {s.paragraphs?.map((t) => (
            <p key={t} className={p}>
              {t}
            </p>
          ))}
          {s.items && (
            <ul className="flex flex-col gap-1.5 pl-1">
              {s.items.map((t) => (
                <li key={t} className={`${p} relative pl-4 before:absolute before:top-[0.65em] before:left-0 before:size-1.5 before:rounded-full before:bg-violet-hi`}>
                  {t}
                </li>
              ))}
            </ul>
          )}
          {s.after?.map((t) => (
            <p key={t} className={p}>
              {t}
            </p>
          ))}
        </section>
      ))}
    </div>
  )
}
