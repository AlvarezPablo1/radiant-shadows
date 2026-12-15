import { useEffect, useState } from 'react'
import { COLLECTION_KEYS } from '../../shared/content/collections'
import type { Content } from '../../shared/content/content'
import { textsOf } from '../../shared/content/translatable'
import { ActionButton } from '../../shared/ui/ActionButton'
import { cx } from '../../shared/lib/cx'
import { loadTranslations, saveTranslations, translateTexts } from '../lib/api'
import { useUnsaved } from '../lib/useUnsaved'
import { SCHEMAS } from '../schemas'
import { inputCls } from './styles'

type Status = { kind: 'idle' | 'busy' | 'ok' | 'error'; text?: string }

/**
 * Web en inglés: lo que se carga en el panel se traduce solo al guardarlo. Acá se ve cada texto con su traducción
 * para corregir la que no quede bien, y se puede pedir que se traduzca lo que haya quedado sin traducir.
 */
export function TranslationsEditor({ content, onDirty }: { content: Content; onDirty: (dirty: boolean) => void }) {
  const [map, setMap] = useState<Record<string, string> | null>(null)
  const [edits, setEdits] = useState<Record<string, string>>({})
  const [status, setStatus] = useState<Status>({ kind: 'idle' })

  useEffect(() => {
    loadTranslations().then(setMap, (e: Error) => setStatus({ kind: 'error', text: e.message }))
  }, [])

  // los textos de cada sección que hoy se muestran en la web (lo viejo que ya no está no aparece)
  const groups = COLLECTION_KEYS.map((k) => ({ key: k, label: SCHEMAS.find((s) => s.key === k)!.label, texts: textsOf(k, content[k]) })).filter((g) => g.texts.length)
  const [onlyMissing, setOnlyMissing] = useState(false)
  const all = [...new Set(groups.flatMap((g) => g.texts))]
  const missing = map ? all.filter((t) => !Object.hasOwn(map, t) || !map[t].trim()) : []
  const changed = Object.keys(edits).length > 0
  const busy = status.kind === 'busy'

  useUnsaved(changed || busy)
  useEffect(() => onDirty(changed || busy), [changed, busy, onDirty])

  async function run(task: () => Promise<Record<string, string>>, done: string) {
    setStatus({ kind: 'busy' })
    try {
      setMap(await task())
      setEdits({})
      setStatus({ kind: 'ok', text: done })
    } catch (e) {
      setStatus({ kind: 'error', text: (e as Error).message })
    }
  }

  return (
    <section aria-labelledby="section-title" className="flex flex-col gap-5 pb-24 md:pb-0">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <h1 id="section-title" className="font-brand-title text-[clamp(22px,2.8vw,35px)] text-white max-md:hidden">
            INGLÉS
          </h1>
          <p className="mt-2 max-w-150 text-[14px] text-body max-md:mt-0">
            Lo que cargás en el panel se traduce solo al inglés cuando lo guardás. Si alguna traducción no quedó bien, corregila acá y guardá.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {missing.length > 0 && (
            <ActionButton variant="ghost" onClick={() => run(() => translateTexts(missing), 'Traducido')} disabled={busy || changed}>
              TRADUCIR LO QUE FALTA ({missing.length})
            </ActionButton>
          )}
          <ActionButton onClick={() => run(() => saveTranslations(edits), 'Cambios guardados')} disabled={busy || !changed}>
            GUARDAR
          </ActionButton>
        </div>
      </header>

      {map && <label className="flex cursor-pointer items-center gap-2 text-sm text-mist">
        <input type="checkbox" checked={onlyMissing} onChange={(e) => setOnlyMissing(e.target.checked)} />
        Solo pendientes ({missing.length} de {all.length} textos únicos)
      </label>}
      {!map && status.kind !== 'error' && <p className="text-muted">Cargando…</p>}
      {map &&
        groups.map((g) => onlyMissing ? { ...g, texts: g.texts.filter((text) => missing.includes(text)) } : g)
          .filter((g) => g.texts.length).map((g) => (
          <div key={g.key} className="flex flex-col gap-2.5">
            <h2 className="mt-2 font-display text-[15px] tracking-[0.3em] text-muted">{g.label.toUpperCase()}</h2>
            <ul className="flex flex-col gap-2.5">
              {g.texts.map((es) => {
                const value = edits[es] ?? map[es] ?? ''
                return (
                  <li key={es} className="grid grid-cols-2 items-center gap-4 rounded-2xl border border-violet-hi/20 bg-night/50 p-3.5 max-md:grid-cols-1 max-md:gap-2">
                    <p className="text-[14px] text-body">{es}</p>
                    <input
                      disabled={busy}
                      value={value}
                      placeholder="Sin traducir"
                      aria-label={`En inglés: ${es}`}
                      lang="en"
                      onChange={(e) => setEdits((x) => ({ ...x, [es]: e.target.value }))}
                      className={cx(inputCls, !(es in map) && !edits[es] && 'border-ember/60')}
                    />
                  </li>
                )
              })}
            </ul>
          </div>
        ))}
      {map && groups.length === 0 && <p className="text-muted">Todavía no hay contenido para traducir.</p>}

      {status.kind !== 'idle' && (
        <p
          role="status"
          className={cx(
            'fixed bottom-6 left-1/2 z-30 -translate-x-1/2 rounded-full border px-5 py-2.5 text-sm whitespace-nowrap shadow-[0_10px_30px_rgb(0_0_0/0.5)] backdrop-blur-md max-md:bottom-24',
            status.kind === 'error' ? 'border-danger/50 bg-night/90 text-danger' : status.kind === 'ok' ? 'border-success/40 bg-night/90 text-success' : 'border-violet-hi/40 bg-night/90 text-mist',
          )}
        >
          {status.kind === 'busy' ? 'Un momento…' : status.kind === 'ok' ? `✓ ${status.text}` : status.text}
        </p>
      )}
    </section>
  )
}
