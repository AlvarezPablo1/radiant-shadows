/** La versión devuelta por Blob confirma la escritura sin consultar todas las secciones. */
export async function saveList(url: string, items: unknown[], version: string): Promise<string> {
  const response = await fetch(url, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', 'X-Content-Version': version },
    body: JSON.stringify(items),
  })
  const result = await response.json().catch(() => null)
  if (!response.ok) throw new Error(result?.error ?? `Error ${response.status}`)
  if (!result?.version) throw new Error('No se pudo confirmar el guardado. Revisá la lista antes de reintentar.')
  return result.version
}
