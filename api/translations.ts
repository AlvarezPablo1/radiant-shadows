import { readTranslations } from '../server/translate.js'

/** GET /api/translations — el contenido del panel traducido al inglés (texto en español → inglés), para la web pública */
export async function GET() {
  try {
    return Response.json(await readTranslations(), {
      headers: { 'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=600' },
    })
  } catch (e) {
    console.error(e)
    return Response.json({}, { status: 500 })
  }
}
