import { readTranslations } from '../server/translate.js'

/** GET /api/translations — el contenido del panel traducido al inglés (texto en español → inglés), para la web pública */
export async function GET() {
  try {
    return Response.json(await readTranslations(), {
      headers: { 'Cache-Control': 'public, s-maxage=10, stale-while-revalidate=60' },
    })
  } catch (e) {
    console.error(e)
    return Response.json({}, { status: 500 })
  }
}
