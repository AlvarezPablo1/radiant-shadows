import { FONT_ROLES } from '../brand'
import { POST_TYPES } from '../data/postTypes'
import { addCustomFont, customFonts, fontWeight } from '../lib/fonts'
import { idbGet } from '../lib/idb'
import { storeBlob } from '../lib/images'
import { FORMAT_IDS, type TextLayer } from '../types'
import { create, type Design } from './store'

type Bundle = Design & {
  schema: 'rs-mediakit-1'
  name: string
  images: Record<string, string>
  fonts: Record<string, string>
}

function check(ok: unknown): asserts ok {
  if (!ok) throw new TypeError('Editable inválido')
}

function record(v: unknown) {
  return !!v && typeof v === 'object' && !Array.isArray(v)
}

function validate({ schema, name, format, doc, tweaks, images, fonts }: Bundle) {
  check(schema === 'rs-mediakit-1' && typeof name === 'string' && name.trim())
  check(record(images) && record(fonts) && record(tweaks) && FORMAT_IDS.includes(format))
  check(POST_TYPES.some(t => t.id === doc.type) && ['main', 'gc'].includes(doc.roster))
  check(['none', 'players', 'mascots'].includes(doc.visual) && Number.isInteger(doc.variant) && typeof doc.mascot === 'string')
  check(record(doc.fields) && Object.values(doc.fields).every(v => typeof v === 'string'))
  check(Array.isArray(doc.people) && doc.people.every(p => typeof p === 'string'))
  check(['deep', 'violet', 'shadow', 'ember'].includes(doc.bg.tone))
  for (const value of [doc.bg.smoke, doc.bg.fire, doc.bg.hex, doc.bg.scales, doc.bg.particles, doc.bg.sparkles, doc.bg.shadows, doc.bg.neon ?? 0])
    check(Number.isFinite(value) && Math.abs(value) <= 10)
  check(record(doc.layers) && Object.hasOwn(doc.layers, format))
  check(typeof doc.bg.preset === 'string' && Number.isFinite(doc.bg.seed))
  check(['none', 'rs', 'gc'].includes(doc.bg.silhouette))
  for (const [key, layers] of Object.entries(doc.layers)) {
    check(FORMAT_IDS.some(f => f === key) && Array.isArray(layers) && layers.length <= 1000)
    for (const l of layers) {
      check(['text', 'image', 'shape'].includes(l.type) && typeof l.id === 'string' && typeof l.name === 'string')
      check(l.bind == null || typeof l.bind === 'string' && !Object.hasOwn(Object.prototype, l.bind))
      check(typeof l.visible === 'boolean' && typeof l.locked === 'boolean' && Number.isFinite(l.opacity))
      check([l.x, l.y, l.width, l.rotation, l.type === 'text' ? l.fontSize : l.height].every(n => Number.isFinite(n) && Math.abs(n) < 50000))
      if (l.type === 'text') {
        check(typeof l.text === 'string' && l.text.length <= 100000 && typeof l.font === 'string' && !Object.hasOwn(Object.prototype, l.font))
        check(typeof l.fill === 'string' && Number.isFinite(l.letterSpacing) && Number.isFinite(l.lineHeight))
      }
      if (l.type === 'shape') check(['rect', 'line', 'corner', 'hex', 'slash', 'frame'].includes(l.shape))
      if (l.type === 'image') check(typeof l.src === 'string')
    }
  }
  for (const tweak of Object.values(tweaks)) check(record(tweak))
}

// Sólo se recorren campos de imagen. Un texto que empieza con "idb:" sigue siendo texto.
function mapImages({ doc, tweaks }: Design, map: (ref: string) => string) {
  function image(value: string) {
    check(typeof value === 'string')
    if (value.startsWith('idb:')) return map(value)
    check(!value || /^\/brand\/[\w./%-]+$/.test(value) && !value.includes('..') || /^data:image\/(png|jpeg|webp);base64,/.test(value))
    return value
  }
  if (doc.bg.image) doc.bg.image = image(doc.bg.image)
  for (const key of ['rivalLogo', 'sponsorLogo', 'tournamentLogo'])
    if (doc.fields[key]) doc.fields[key] = image(doc.fields[key])
  for (const tweak of Object.values(tweaks)) if (tweak.photo) tweak.photo = image(tweak.photo)
  for (const layer of Object.values(doc.layers).flat()) if (layer.type === 'image') layer.src = image(layer.src)
}

const texts = ({ doc }: Design) => Object.values(doc.layers).flat().filter((l): l is TextLayer => l.type === 'text')
const fontKey = (font: string) => (Object.hasOwn(FONT_ROLES, font) ? 'font-' : 'fontc-') + font

function encode(blob: Blob) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(blob)
  })
}

export async function downloadProject(name: string, { doc, format, tweaks }: Design) {
  const bundle: Bundle = { schema: 'rs-mediakit-1', name, ...structuredClone({ doc, format, tweaks }), images: {}, fonts: {} }
  const refs = new Set<string>()
  mapImages(bundle, ref => { refs.add(ref); return ref })
  for (const ref of refs) {
    const blob = await idbGet(ref.slice(4))
    if (!(blob instanceof Blob)) throw new Error('Falta una foto')
    bundle.images[ref] = await encode(blob)
  }
  for (const font of new Set(texts(bundle).map(l => l.font))) {
    const buffer = await idbGet<ArrayBuffer>(fontKey(font))
    if (buffer) bundle.fonts[font] = await encode(new Blob([buffer], { type: 'application/octet-stream' }))
  }
  const file = new Blob([JSON.stringify(bundle)], { type: 'application/json' })
  const link = document.createElement('a')
  link.href = URL.createObjectURL(file)
  link.download = name.replace(/[^\p{L}\d _-]/gu, '_') + '.rs.json'
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 30000)
}

function decode(data: string, font = false) {
  check(typeof data === 'string' && (font ? /^data:application\/octet-stream;base64,/ : /^data:image\/(png|jpeg|webp);base64,/).test(data))
  const bytes = Uint8Array.from(atob(data.split(',')[1]), c => c.charCodeAt(0))
  return new Blob([bytes], { type: data.slice(5, data.indexOf(';')) })
}

export async function importProject(file: File) {
  check(file.size <= 128 * 1024 * 1024)
  const bundle: Bundle = JSON.parse(await file.text(), (key, value) => {
    check(!['__proto__', 'constructor', 'prototype'].includes(key))
    return value
  })
  validate(bundle)
  const images = new Map<string, Blob>()
  mapImages(bundle, ref => {
    if (!images.has(ref)) images.set(ref, decode(bundle.images[ref]))
    return ref
  })
  for (const image of images.values()) {
    const bitmap = await createImageBitmap(image).catch(() => { throw new TypeError('Imagen inválida') })
    bitmap.close()
  }
  const layers = texts(bundle)
  for (const font of new Set(layers.map(l => l.font))) {
    if (!Object.hasOwn(bundle.fonts, font)) continue
    const data = bundle.fonts[font]
    const blob = decode(data, true)
    const current = await idbGet<ArrayBuffer>(fontKey(font))
    if (current && await encode(new Blob([current], { type: blob.type })) === data) continue
    const hash = await crypto.subtle.digest('SHA-256', await blob.arrayBuffer())
    const suffix = Array.from(new Uint8Array(hash, 0, 6), n => n.toString(16).padStart(2, '0')).join('')
    const alias = 'Proyecto ' + suffix
    if (!customFonts().includes(alias)) await addCustomFont(new File([blob], alias), alias)
    for (const layer of layers) if (layer.font === font) {
      layer.weight ??= fontWeight(font)
      layer.font = alias
    }
  }
  const refs = new Map<string, string>()
  for (const [ref, blob] of images) refs.set(ref, await storeBlob(blob))
  mapImages(bundle, ref => refs.get(ref)!)
  return create(bundle.name.trim(), bundle)
}
