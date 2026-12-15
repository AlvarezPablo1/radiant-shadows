import { validationError } from '../../server/validate.js'
import { requireSession } from '../../server/auth.js'
import { readForEditor, writeCollection } from '../../server/content.js'
import { waitUntil } from '@vercel/functions'
import { isCollectionKey } from '../../src/shared/content/collections.js'
import { textsOf } from '../../src/shared/content/translatable.js'
import { translateMissing } from '../../server/translate.js'

const MAX_BYTES = 500_000

export async function GET(request: Request) {
  const denied = await requireSession(request)
  if (denied) return denied
  try {
    return Response.json(await readForEditor(), { headers: { 'Cache-Control': 'no-store' } })
  } catch (error) {
    console.error(error)
    return Response.json({ error: 'No se pudo cargar el contenido' }, { status: 500 })
  }
}

/** PUT /api/admin/content?collection=news — reemplaza una sección completa (lista de elementos) */
export async function PUT(request: Request) {
  const denied = await requireSession(request)
  if (denied) return denied

  const key = new URL(request.url).searchParams.get('collection')
  if (!isCollectionKey(key)) return Response.json({ error: 'Sección desconocida' }, { status: 400 })

  const text = await request.text()
  if (Buffer.byteLength(text) > MAX_BYTES) return Response.json({ error: 'Demasiado contenido' }, { status: 413 })
  let items: unknown
  try {
    items = JSON.parse(text)
  } catch {
    return Response.json({ error: 'Formato inválido' }, { status: 400 })
  }
  if (!Array.isArray(items)) return Response.json({ error: 'Se esperaba una lista' }, { status: 400 })
  const error = validationError(key, items)
  if (error) return Response.json({ error }, { status: 400 })

  try {
    const response = await writeCollection(key, items, request.headers.get('X-Content-Version'))
    if (!response.ok) return response
    // lo nuevo se traduce al inglés con la IA después de responder (si falla, el guardado ya quedó hecho)
    waitUntil(translateMissing(textsOf(key, items)).catch((e) => console.error('No se pudo traducir', e)))
    return response
  } catch (e) {
    console.error(e)
    return Response.json({ error: 'No se pudo guardar' }, { status: 500 })
  }
}
