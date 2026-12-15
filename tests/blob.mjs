// Sustituto local del almacenamiento. Ninguna prueba de escritura toca Vercel.
export const files = new Map()
export class BlobPreconditionFailedError extends Error {}

export async function get(source, options) {
  const path = new URL(source, 'https://local').pathname
  const data = files.get(options.access + path)
  return data ? { statusCode: 200, blob: { etag: data.compressed ? 'W/' + data.etag : data.etag }, stream: new Response(data.body).body } : null
}

export async function put(path, body, options) {
  const key = options.access + '/' + path
  const stored = files.get(key)
  if (options.ifMatch && stored?.etag !== options.ifMatch) throw new BlobPreconditionFailedError()
  if (stored && options.allowOverwrite === false) throw new Error('Ya existe')
  const etag = crypto.randomUUID()
  files.set(key, { body, etag })
  return { etag }
}
