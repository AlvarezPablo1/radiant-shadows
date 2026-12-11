import { generateText, jsonSchema, Output } from 'ai'
import { readJson, writeJson } from './content.js'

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

export const writeTranslations = (map: Translations) => writeJson(FILE, map)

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
  const missing = [...new Set(texts.map((t) => t.trim()).filter((t) => t && !(t in map)))]
  if (!missing.length) return map
  for (let i = 0; i < missing.length; i += BATCH) {
    const chunk = missing.slice(i, i + BATCH)
    const done = await translateBatch(chunk)
    chunk.forEach((es, j) => (map[es] = done[j].trim() || es))
  }
  await writeTranslations(map)
  return map
}
