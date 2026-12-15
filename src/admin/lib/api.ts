import { saveList } from '../../shared/content/save'
import type { CollectionKey } from '../../shared/content/collections'
import { compressImage } from './compress'
import { DEFAULT_CONTENT, type Content } from '../../shared/content/content'

/** Sesión iniciada en /admin */
export async function hasSession() {
  const r = await fetch('/api/admin/session', { cache: 'no-store' })
  return r.ok
}

export interface EditorData {
  content: Content
  versions: Record<CollectionKey, string>
}

export async function loadContent(): Promise<EditorData> {
  const r = await fetch('/api/admin/content', { cache: 'no-store' })
  if (!r.ok) throw new Error('No se pudo cargar el contenido')
  const { content, versions } = await r.json()
  return { content: { ...DEFAULT_CONTENT, ...content }, versions }
}

async function errorText(r: Response) {
  const data = (await r.json().catch(() => null)) as { error?: string } | null
  return data?.error ?? `Error ${r.status}`
}

export const saveCollection = (key: CollectionKey, items: unknown[], version: string) =>
  saveList(`/api/admin/content?collection=${key}`, items, version)

/** Sube una imagen (achicada y en WebP) y devuelve su URL pública */
export async function uploadImage(file: File): Promise<string> {
  const body = new FormData()
  body.append('file', await compressImage(file))
  const r = await fetch('/api/admin/upload', { method: 'POST', body })
  if (!r.ok) throw new Error(await errorText(r))
  return ((await r.json()) as { url: string }).url
}

type Translations = Record<string, string>

/** Las traducciones al inglés del contenido (texto en español → inglés) */
export async function loadTranslations(): Promise<Translations> {
  const r = await fetch('/api/admin/translations', { cache: 'no-store' })
  if (!r.ok) throw new Error(await errorText(r))
  return (await r.json()) as Translations
}

/** Traduce con la IA los textos que todavía no tienen traducción; devuelve todas */
export async function translateTexts(texts: string[]): Promise<Translations> {
  const r = await fetch('/api/admin/translations', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ texts }) })
  if (!r.ok) throw new Error(await errorText(r))
  return (await r.json()) as Translations
}

/** Guarda correcciones hechas a mano; devuelve todas */
export async function saveTranslations(edits: Translations): Promise<Translations> {
  const r = await fetch('/api/admin/translations', { method: 'PUT', headers: { 'content-type': 'application/json' }, body: JSON.stringify(edits) })
  if (!r.ok) throw new Error(await errorText(r))
  return (await r.json()) as Translations
}
