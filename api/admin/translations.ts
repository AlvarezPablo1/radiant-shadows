import { requireSession } from '../../server/auth.js'
import { readTranslations, translateMissing, writeTranslations } from '../../server/translate.js'

const MAX_BYTES = 500_000

async function readBody(request: Request): Promise<unknown> {
  const text = await request.text()
  if (text.length > MAX_BYTES) throw new Error('Demasiado contenido')
  return JSON.parse(text)
}

const isTexts = (v: unknown): v is string[] => Array.isArray(v) && v.every((t) => typeof t === 'string')
const isMap = (v: unknown): v is Record<string, string> => !!v && typeof v === 'object' && !Array.isArray(v) && Object.values(v).every((t) => typeof t === 'string')

/** GET /api/admin/translations — todas las traducciones, al momento */
export async function GET(request: Request) {
  const denied = await requireSession(request)
  if (denied) return denied
  try {
    return Response.json(await readTranslations(), { headers: { 'Cache-Control': 'no-store' } })
  } catch (e) {
    console.error(e)
    return Response.json({ error: 'No se pudieron leer las traducciones' }, { status: 500 })
  }
}

/** POST /api/admin/translations — { texts: [...] }: traduce con la IA los que todavía no tienen traducción */
export async function POST(request: Request) {
  const denied = await requireSession(request)
  if (denied) return denied
  let body: unknown
  try {
    body = await readBody(request)
  } catch {
    return Response.json({ error: 'Formato inválido' }, { status: 400 })
  }
  const texts = (body as { texts?: unknown })?.texts
  if (!isTexts(texts)) return Response.json({ error: 'Se esperaba una lista de textos' }, { status: 400 })
  try {
    return Response.json(await translateMissing(texts))
  } catch (e) {
    console.error(e)
    return Response.json({ error: 'No se pudo traducir. Probá de nuevo en un rato.' }, { status: 502 })
  }
}

/** PUT /api/admin/translations — { "texto en español": "corrección en inglés", ... }: guarda correcciones a mano */
export async function PUT(request: Request) {
  const denied = await requireSession(request)
  if (denied) return denied
  let edits: unknown
  try {
    edits = await readBody(request)
  } catch {
    return Response.json({ error: 'Formato inválido' }, { status: 400 })
  }
  if (!isMap(edits)) return Response.json({ error: 'Se esperaban pares de textos' }, { status: 400 })
  try {
    const map = { ...(await readTranslations()), ...edits }
    await writeTranslations(map)
    return Response.json(map)
  } catch (e) {
    console.error(e)
    return Response.json({ error: 'No se pudo guardar' }, { status: 500 })
  }
}
