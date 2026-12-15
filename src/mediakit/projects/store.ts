import { loadDoc } from '../data/doc'
import type { LocalTweaks } from '../data/roster'
import type { FormatId, PostDoc } from '../types'
import { readTweaks } from '../useRosters'

export type Design = { doc: PostDoc; format: FormatId; tweaks: LocalTweaks }
export type Version = Design & { date: number }
export type Card = { id: string; name: string; preview: string; updated: number; trash: boolean; favorite?: boolean; folder?: string }
export type Project = Card & Design & { versions: Version[] }
const active = 'rs-project-active'
const pending = 'rs-project-pending-'
let connection: Promise<IDBDatabase> | undefined

function database() {
  return connection ??= new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open('rs-projects', 1)
    request.onupgradeneeded = () => {
      for (const store of ['cards', 'designs']) request.result.createObjectStore(store)
    }
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

export async function cards(): Promise<Card[]> {
  const db = await database()
  return new Promise<Card[]>((resolve, reject) => {
    const request = db.transaction('cards').objectStore('cards').getAll()
    request.onsuccess = () => resolve(request.result.sort((a, b) => b.updated - a.updated))
    request.onerror = () => reject(request.error)
  })
}

export function create(name: string, { doc, format, tweaks }: Design, preview = ''): Project {
  return { id: crypto.randomUUID?.() ?? crypto.getRandomValues(new Uint32Array(4)).join('-'), name, doc, format, tweaks, preview, trash: false, updated: Date.now(), versions: [] }
}

// La ficha y el contenido se confirman juntos. La galería sólo lee las fichas.
export async function change(id: string, edit: (current: Project | undefined) => Project): Promise<Project> {
  const db = await database()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(['cards', 'designs'], 'readwrite')
    const designs = tx.objectStore('designs')
    const request = designs.get(id)
    let project: Project
    request.onsuccess = () => {
      try {
        project = edit(request.result)
      } catch (error) {
        tx.abort()
        reject(error)
        return
      }
      const { id, name, preview, updated, trash, favorite, folder } = project
      designs.put(project, id)
      tx.objectStore('cards').put({ id, name, preview, updated, trash, favorite, folder }, id)
    }
    tx.oncomplete = () => resolve(project)
    tx.onabort = () => reject(tx.error)
  })
}

export const saveNew = (project: Project) => change(project.id, () => project)

export function snapshot(p: Project): Version {
  return { doc: p.doc, format: p.format, tweaks: p.tweaks, date: p.updated }
}

export function revise(p: Project, design: Design, preview: string, restore = false): Project {
  const before = snapshot(p)
  const same = JSON.stringify({ doc: before.doc, format: before.format, tweaks: before.tweaks }) === JSON.stringify(design)
  if (same) return { ...p, preview: preview || p.preview }
  const checkpoint = restore || p.doc.type !== design.doc.type || Date.now() - (p.versions[0]?.date ?? 0) > 60_000
  const versions = checkpoint && Object.keys(p.doc.layers).length ? [before, ...p.versions].slice(0, 10) : p.versions
  return { ...p, ...design, versions, updated: Date.now(), preview }
}

export function remember(id: string) {
  try { localStorage.setItem(active, id) } catch { /* IndexedDB conserva el diseño */ }
}

export function rescue(id: string, design: Design | null, base?: number) {
  try {
    if (design) localStorage.setItem(pending + id, JSON.stringify({ design, base }))
    else localStorage.removeItem(pending + id)
  } catch { /* respaldo de emergencia al cerrar la pestaña */ }
}

export async function openProject(id: string): Promise<Project> {
  const db = await database()
  const p = await new Promise<Project>((resolve, reject) => {
    const request = db.transaction('designs').objectStore('designs').get(id)
    request.onsuccess = () => request.result ? resolve(request.result) : reject()
    request.onerror = () => reject(request.error)
  })
  let backup
  try { backup = JSON.parse(localStorage.getItem(pending + id) || 'null') } catch { return p }
  if (backup?.base === p.updated) {
    const recovered = await change(id, current => current!.updated === backup.base ? revise(current!, backup.design, '') : current!)
    rescue(id, null)
    return recovered
  }
  return p
}

export function initial() {
  return create('Mi primera publicación', { doc: loadDoc(), format: 'story', tweaks: readTweaks() })
}

export async function start() {
  const list = (await cards()).filter(c => !c.trash)
  let id: string | null = null
  try { id = localStorage.getItem(active) } catch { /* abrir el más reciente */ }
  const last = list.find(c => c.id === id) ?? list[0]
  return last ? openProject(last.id) : saveNew(initial())
}

/** Recorrer también papelera y versiones, sin cargar la biblioteca completa en memoria. */
export async function visitDesigns(visit: (project: Project) => void) {
  const db = await database()
  return new Promise<void>((resolve, reject) => {
    const tx = db.transaction('designs')
    const request = tx.objectStore('designs').openCursor()
    request.onsuccess = () => {
      const cursor = request.result
      if (!cursor) return
      try {
        visit(cursor.value)
        cursor.continue()
      } catch (error) {
        tx.abort()
        reject(error)
      }
    }
    tx.onabort = () => reject(tx.error)
    tx.oncomplete = () => resolve()
  })
}
