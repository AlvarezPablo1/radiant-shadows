import { generateText, jsonSchema, Output } from 'ai'
import { readDocument, saveVersioned } from './versioned.js'
import { readJson } from './content.js'

/**
 * Traducción al inglés del contenido del panel, con la IA de Vercel (AI Gateway).
 * Se guarda un solo archivo con pares "texto en español → inglés": así cada texto se traduce una sola vez,
 * un cambio en el panel sólo traduce lo nuevo y una corrección a mano no se pisa.
 */
const FILE = 'content/translations-en.json'
// modelo chico y barato, del plan gratis de la IA de Vercel; se puede cambiar con AI_TRANSLATE_MODEL
const MODEL = process.env.AI_TRANSLATE_MODEL || 'google/gemini-2.5-flash-lite'
// de a tandas, para que cada pedido sea corto
const BATCH = 40

export type Translations = Record<string, string>

export const readTranslations = async () => (await readJson<Translations>(FILE)) ?? {}

/** Releer después de la generación y combinar sólo los cambios de este pedido. */
export async function writeTranslations(edits: Translations, mode: 'manual' | 'automatic'): Promise<Translations> {
  for (let attempt = 0; attempt < 3; attempt++) {
    const { items, version } = await readDocument(FILE)
    if (items !== null && (typeof items !== 'object' || Array.isArray(items) || !Object.values(items).every((v) => typeof v === 'string'))) {
      throw new Error('Diccionario inválido')
    }
    const current = (items ?? {}) as Translations
    const additions = Object.entries(edits).filter(([key]) =>
      mode === 'manual' || !Object.hasOwn(current, key) || !current[key].trim(),
    )
    const next = { ...current, ...Object.fromEntries(additions) }
    const result = await saveVersioned(FILE, next, version)
    if (result.ok) return next
    if (result.status !== 409) break
  }
  throw new Error('El diccionario cambió durante el guardado. Volvé a intentar.')
}

const INSTRUCTIONS = `You translate website content for Radiant Shadows, an Argentine Valorant esports organization, from Argentine Spanish into natural English.
Rules:
- Keep names of people, teams, tournaments, organizers and brands exactly as they are (e.g. "All In Series", "Moonfly", "Game Changers", "VCT Americas").
- Keep esports terms that English speakers use as-is (tryouts, roster, coach, stream, OQ1).
- "Masculino" as a team name is "Men's"; "dragones"/"dragonas" (the team's nickname) is "dragons".
- Keep the same tone, punctuation style, emoji and capitalization (ALL CAPS stays ALL CAPS).
- Dates like "Noviembre 2026" become "November 2026".
- Return one translation per input text, in the same order.`

async function translateBatch(texts: string[]): Promise<string[]> {
  const { output } = await generateText({
    model: MODEL,
    instructions: INSTRUCTIONS,
    prompt: JSON.stringify(texts),
    output: Output.object({
      schema: jsonSchema<{ translations: string[] }>({
        type: 'object',
        properties: { translations: { type: 'array', items: { type: 'string' } } },
        required: ['translations'],
        additionalProperties: false,
      }),
    }),
  })
  if (output.translations.length !== texts.length) throw new Error('La traducción no devolvió un texto por cada uno')
  return output.translations
}

/** Traduce los textos que todavía no tienen traducción y las guarda. Devuelve todas las traducciones. */
export async function translateMissing(texts: string[]): Promise<Translations> {
  const map = await readTranslations()
  const missing = [...new Set(texts.map((t) => t.trim()).filter((t) => t && (!Object.hasOwn(map, t) || !map[t].trim())))]
  if (!missing.length) return map
  const edits: Translations = Object.create(null)
  for (let i = 0; i < missing.length; i += BATCH) {
    const chunk = missing.slice(i, i + BATCH)
    const done = await translateBatch(chunk)
    chunk.forEach((es, j) => (edits[es] = done[j].trim() || es))
  }
  return writeTranslations(edits, 'automatic')
}
