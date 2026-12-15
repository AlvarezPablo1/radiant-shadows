import { COLLECTION_KEYS } from '../src/shared/content/collections.js'
import { readAll } from '../server/content.js'

/**
 * GET /api/content — el contenido guardado desde /admin, para la web pública.
 * Se cachea unos segundos en Vercel; con ?fresh=1 se exige una lectura completa sin caché.
 */
export async function GET(request: Request) {
  const fresh = new URL(request.url).searchParams.has('fresh')
  try {
    const { content, failed } = await readAll()
    if (failed.length) {
      console.error('Secciones sin respuesta', failed)
      if (fresh || failed.length === COLLECTION_KEYS.length) throw new Error('Lectura incompleta')
      return Response.json(content, { headers: { 'Cache-Control': 'no-store', 'X-Missing-Collections': failed.join(',') } })
    }
    return Response.json(content, {
      headers: { 'Cache-Control': fresh ? 'no-store' : 'public, s-maxage=10, stale-while-revalidate=60' },
    })
  } catch (e) {
    console.error(e)
    return Response.json({ error: 'No se pudo leer el contenido' }, { status: 500 })
  }
}
