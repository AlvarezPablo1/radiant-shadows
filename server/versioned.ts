import { BlobPreconditionFailedError, get, put } from '@vercel/blob'

export function storeUrl() {
  const token = process.env.BLOB_READ_WRITE_TOKEN
  if (!token) throw new Error('Falta BLOB_READ_WRITE_TOKEN')
  // el token tiene la forma vercel_blob_rw_<idDelStore>_<secreto>
  return `https://${token.split('_')[3].toLowerCase()}.public.blob.vercel-storage.com`
}

export async function readDocument(path: string) {
  const result = await get(`${storeUrl()}/${path}?v=${Date.now()}`, { access: 'public' })
  if (!result) return { items: null, version: 'new' }
  if (result.statusCode !== 200 || !result.blob.etag) throw new Error('Lectura sin versión')
  const items: unknown = await new Response(result.stream).json()
  if (items === null) throw new Error('Contenido inválido')
  // Blob entrega W/ en respuestas comprimidas. ifMatch espera el ETag del objeto
  // que devuelve list/put, con las mismas comillas y sin el prefijo de transporte.
  return { items, version: result.blob.etag.replace(/^W\//, '') }
}

export async function readVersioned(path: string) {
  const { items, version } = await readDocument(path)
  if (items !== null && !Array.isArray(items)) throw new Error('Se esperaba una lista')
  return { items, version }
}

const conflict = () => Response.json({ error: 'La lista cambió. Copiá tus cambios y recargá antes de volver a guardar.' }, { status: 409 })

/** Verificar la versión en la propia escritura, incluso cuando dos personas crean la lista a la vez. */
export async function saveVersioned(path: string, items: unknown[] | Record<string, string>, version: string | null) {
  if (!version || version.trim() !== version || version.includes('*') || version.includes(',')) {
    return Response.json({ error: 'Falta la versión del contenido. Recargá el panel.' }, { status: 428 })
  }
  try {
    const result = await put(path, JSON.stringify(items), {
      access: 'public',
      addRandomSuffix: false,
      contentType: 'application/json',
      cacheControlMaxAge: 60,
      ...(version === 'new' ? { allowOverwrite: false } : { ifMatch: version }),
    })
    return Response.json({ ok: true, version: result.etag })
  } catch (error) {
    // Al crear, Blob también puede devolver un error genérico de archivo existente.
    if (error instanceof BlobPreconditionFailedError || (version === 'new' && (await readDocument(path)).items !== null)) {
      return conflict()
    }
    throw error
  }
}
