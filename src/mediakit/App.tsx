import Konva from 'konva'
import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { BackgroundPanel } from './components/BackgroundPanel'
import { BrandPanel } from './components/BrandPanel'
import { CanvasStage } from './components/CanvasStage'
import { DownloadModal, type DownloadOpts } from './components/DownloadModal'
import { Icon } from './components/icons'
import { LayersPanel } from './components/LayersPanel'
import { PostPanel } from './components/PostPanel'
import { RosterPanel } from './components/RosterPanel'
import { useUI } from './components/uiContext'
import { CanvasBar } from './components/app/CanvasBar'
import { ExportStage } from './components/app/ExportStage'
import { bleed, NEWS_SIZES, type NewsSize } from './data/newsSizes'
import { useGuides } from './hooks/useGuides'
import { useShortcuts } from './hooks/useShortcuts'
import { buildLayout } from './data/layouts'
import { computeValues, postType, resolveImageBind } from './data/postTypes'
import { getBackground } from './lib/background'
import { loadImage, useCutoutModelStatus } from './lib/images'
import { useAppState } from './state'
import { FORMATS, type FormatId, type ImageLayer, type Layer } from './types'

import { useDraft } from './hooks/useDraft'
import type { Project } from './projects/store'
const Library = lazy(() => import('./projects/Library'))
const CopyPanel = lazy(() => import('./components/CopyPanel').then(({ CopyPanel }) => ({ default: CopyPanel })))

type LeftTab = 'post' | 'bg' | 'roster' | 'brand'
type RightTab = 'layers' | 'copy'

export default function App({ project, open }: { project: Project; open: (p: Project) => void }) {
  const [library, setLibrary] = useState(false)
  const s = useAppState(project)
  const ui = useUI()
  const { doc, roster, format, layers } = s
  const t = postType(doc.type)
  const [left, setLeft] = useState<LeftTab>('post')
  const [right, setRight] = useState<RightTab>('layers')
  const [safe, setSafe] = useState(false)
  const [guidesOn, setGuidesOn] = useState(false)
  const [guides, setGuides] = useGuides()
  const [dl, setDl] = useState(false)
  const [exporting, setExporting] = useState<{ id: number; fmt: FormatId; layers: Layer[]; resolve: (url: string) => void; reject: (error: Error) => void; mime: string; size?: NewsSize } | null>(null)
  const stageRef = useRef<Konva.Stage>(null)
  const draft = useDraft(project, s, stageRef)
  const wrapRef = useRef<HTMLDivElement>(null)
  const [box, setBox] = useState({ w: 600, h: 600 })
  const cutout = useCutoutModelStatus()

  const values = useMemo(() => computeValues(doc, roster), [doc, roster])
  const imageFor = useCallback((l: ImageLayer) => (l.bind ? resolveImageBind(l.bind, doc, roster) : l.src), [doc, roster])
  const feedOk = t.feed(doc)
  const storyOk = !t.story || t.story(doc)

  useEffect(() => {
    const el = wrapRef.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setBox({ w: e.contentRect.width, h: e.contentRect.height }))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const { w: W, h: H } = FORMATS[format]
  const scale = Math.max(0.05, Math.min((box.w - 40) / W, (box.h - 40) / H))

  const goFormat = (f: FormatId) => {
    if (f === 'feed' && !feedOk) {
      ui.toast('Recordá que las publicaciones no tan relevantes no van en este formato (Feed IG).', 'warn')
      return
    }
    if (f === 'story' && !storyOk) return
    s.setSelected(null)
    s.setFormat(f)
  }

  const toggleGuides = useCallback(() => setGuidesOn((g) => !g), [setGuidesOn])
  useShortcuts(s, layers, toggleGuides)

  /** Renderiza un formato en un stage oculto a tamaño real y devuelve el dataURL (las noticias de la web salen del diseño de X). */
  const exportSeq = useRef(0)
  const renderFormat = async (fmt: FormatId, mime: string, size?: NewsSize) => {
    const { w, h } = size ? NEWS_SIZES[size] : FORMATS[fmt]
    const base = doc.layers[fmt] ?? buildLayout(doc, roster, fmt)
    const ls = size ? bleed(base, w, h) : base
    await Promise.all([
      getBackground(doc.bg, w, h, true),
      ...ls.filter((l): l is ImageLayer => l.type === 'image' && l.visible).map((l) => {
        const src = imageFor(l)
        return src ? loadImage(src) : undefined
      }),
      document.fonts.ready,
    ])
    // cada exportación monta un stage nuevo (id distinto), aunque sea el mismo formato
    const id = ++exportSeq.current
    return new Promise<string>((resolve, reject) => setExporting({ id, fmt, layers: ls, resolve, reject, mime, size }))
  }

  const download = async (o: DownloadOpts) => {
    setDl(false)
    ui.busy('Generando imágenes…')
    try {
      const mime = o.type === 'jpg' ? 'image/jpeg' : 'image/png'
      const date = new Date().toISOString().slice(0, 10)
      const jobs = [
        ...o.formats.map((f) => ({ fmt: f, size: undefined, name: FORMATS[f].label.replace(/\s+/g, '-') })),
        ...o.news.map((n) => ({ fmt: 'x' as FormatId, size: n, name: NEWS_SIZES[n].file })),
      ]
      for (const j of jobs) {
        const url = await renderFormat(j.fmt, mime, j.size)
        const a = document.createElement('a')
        a.href = url
        a.download = `RS_${doc.type}_${j.name}_${date}.${o.type}`
        a.click()
        await new Promise((r) => setTimeout(r, 250))
      }
      ui.toast(jobs.length > 1 ? `${jobs.length} imágenes descargadas` : 'Imagen descargada')
    } catch {
      setExporting(null)
      ui.toast('No se pudo generar la imagen. Revisá las fotos y fuentes de la placa y volvé a intentar.', 'warn')
    } finally {
      ui.busy(null)
    }
  }

  return (
    <div className="app">
      <aside className="left" aria-label="Configuración de la publicación">
        <div className="side-head">
          <img src={doc.roster === 'gc' ? '/brand/logos/gc-positive.png' : '/brand/logos/rs-positive.png'} alt="" />
          <div>
            <h1 aria-label="Radiant Shadows · Creador de publicaciones">RADIANT SHADOWS</h1>
            <span>Creador de publicaciones</span>
          </div>
          <a className="tbtn icon logout" href="/api/logout" title="Cerrar sesión" aria-label="Cerrar sesión">
            <Icon name="logout" />
          </a>
        </div>
        <button className="project-link" onClick={() => setLibrary(true)}>Mis proyectos <span>{project.name}</span></button>
        {library && <Suspense fallback={<span>Cargando…</span>}><Library project={project} draft={draft} open={open} close={() => setLibrary(false)} /></Suspense>}
        <div className="tabs">
          {(
            [
              ['post', 'Publicación'],
              ['bg', 'Fondo'],
              ['roster', 'Roster'],
              ['brand', 'Marca'],
            ] as [LeftTab, string][]
          ).map(([k, label]) => (
            <button key={k} aria-pressed={left === k} className={left === k ? 'on' : ''} onClick={() => setLeft(k)}>
              {label}
            </button>
          ))}
        </div>
        {left === 'post' && <PostPanel s={s} />}
        {left === 'bg' && <BackgroundPanel s={s} />}
        {left === 'roster' && <RosterPanel s={s} />}
        {left === 'brand' && <BrandPanel />}
      </aside>

      {/* clic en cualquier lugar fuera del diseño (área gris, barra de arriba): deselecciona */}
      <main className="center" onMouseDown={(e) => !(e.target as Element).closest('.konvajs-content') && s.setSelected(null)}>
        <CanvasBar s={s} feedOk={feedOk} storyOk={storyOk} goFormat={goFormat} guides={guides} setGuides={setGuides} guidesOn={guidesOn} setGuidesOn={setGuidesOn} safe={safe} setSafe={setSafe} />
        <div className="canvas-wrap" ref={wrapRef}>
          <div className="canvas-frame" style={{ width: W * scale, height: H * scale }}>
            <CanvasStage
              ref={stageRef}
              width={W}
              height={H}
              scale={scale}
              bg={doc.bg}
              layers={layers}
              values={values}
              imageFor={imageFor}
              selection={s.selection}
              onSelect={(id, additive) => {
                if (id && additive) s.toggleSelected(id)
                else s.setSelected(id)
                if (id) setRight('layers')
              }}
              onSelectMany={(ids) => {
                s.setSelection(ids)
                if (ids.length) setRight('layers')
              }}
              onChange={s.updateLayer}
              onChangeMany={s.updateLayers}
              onTextEdit={() => setRight('layers')}
              safeZone={safe && format === 'story'}
              guides={guides}
              showGuides={guidesOn}
            />
          </div>
        </div>
        <p className="hint">
          {draft.failed ? <strong role="alert">No se pudo guardar el borrador local. Exportá antes de salir.</strong>
            : 'Shift + clic o arrastrar un recuadro para seleccionar varios · flechas para ajustar · G guías · Supr borrar'}
          <span className={'model-status ' + cutout}>
            <Icon name="sparkle" size={12} />
            {cutout === 'ready' ? 'Recorte IA listo' : cutout === 'loading' ? 'Preparando recorte IA…' : cutout === 'error' ? 'Recorte IA no disponible' : ''}
          </span>
        </p>
      </main>

      <aside className="right" aria-label="Edición y descarga">
        <div className="side-head actions">
          <button className="tbtn icon" onClick={s.undo} disabled={!s.canUndo} title="Deshacer (⌘Z)" aria-label="Deshacer">
            <Icon name="undo" />
          </button>
          <button className="tbtn icon" onClick={s.redo} disabled={!s.canRedo} title="Rehacer (⇧⌘Z)" aria-label="Rehacer">
            <Icon name="redo" />
          </button>
          <button className="btn primary dl" onClick={() => (s.setSelected(null), setDl(true))}>
            <Icon name="download" />
            Descargar
          </button>
        </div>
        <div className="tabs">
          <button aria-pressed={right === 'layers'} className={right === 'layers' ? 'on' : ''} onClick={() => setRight('layers')}>
            Edición
          </button>
          <button aria-pressed={right === 'copy'} className={right === 'copy' ? 'on' : ''} onClick={() => setRight('copy')}>
            Copy
          </button>
        </div>
        {right === 'layers' ? <LayersPanel s={s} values={values} /> : <Suspense fallback={<p role="status">Cargando textos…</p>}><CopyPanel s={s} /></Suspense>}
      </aside>

      {dl && <DownloadModal s={s} onClose={() => setDl(false)} onDownload={download} />}

      {exporting &&
        createPortal(
          <div className="export-host" aria-hidden>
            <ExportStage
              key={exporting.id}
              {...exporting}
              bg={doc.bg}
              values={values}
              imageFor={imageFor}
              onDone={(url) => {
                exporting.resolve(url)
                setExporting(null)
              }}
            />
          </div>,
          document.body,
        )}
    </div>
  )
}
