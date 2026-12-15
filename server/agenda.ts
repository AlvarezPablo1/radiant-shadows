import { createHash } from 'node:crypto'
import { readVersioned, saveVersioned } from './versioned.js'

function agendaPath() {
  const token = process.env.BLOB_READ_WRITE_TOKEN
  if (!token) throw new Error('Falta BLOB_READ_WRITE_TOKEN')
  const code = createHash('sha256').update(`${token}:agenda`).digest('hex').slice(0, 32)
  return `privado/agenda-${code}.json`
}

export async function readAgenda() {
  const { items, version } = await readVersioned(agendaPath())
  return { items: items ?? [], version }
}

export function writeAgenda(items: unknown[], version: string | null) {
  return saveVersioned(agendaPath(), items, version)
}
