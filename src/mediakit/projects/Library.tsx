import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { newDoc } from '../data/doc'
import { postType } from '../data/postTypes'
import type { useDraft } from '../hooks/useDraft'
import { FORMATS } from '../types'
import { cards, change, create, openProject, revise, saveNew, snapshot, type Card, type Project } from './store'
import { downloadProject, importProject } from './portable'

type Props = { project: Project; draft: ReturnType<typeof useDraft>; open: (p: Project) => void; close: () => void }
const date = (value: number) => new Date(value).toLocaleString('es-AR', { dateStyle: 'short', timeStyle: 'medium' })

const normalize = (v: string) => v.trim().toLowerCase().normalize('NFD').replace(/\p{M}/gu, '')

export default function Library({ project, draft, open, close }: Props) {
  const dialog = useRef<HTMLDialogElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const [list, setList] = useState<Card[]>([])
  const [active, setActive] = useState<Project | null>(null)
  const [tab, setTab] = useState<'projects' | 'trash' | 'versions'>('projects')
  const [edit, setEdit] = useState<Card | 'new' | null>(null)
  const [query, setQuery] = useState('')
  const [favorite, setFavorite] = useState(false)
  const [folder, setFolder] = useState('*')
  const [moving, setMoving] = useState<Card | null>(null)
  const [destination, setDestination] = useState('')
  const [name, setName] = useState('')
  const [busy, setBusy] = useState(true)
  const [error, setError] = useState('')
  const { flush } = draft
  useLayoutEffect(() => {
    const element = dialog.current!
    element.showModal()
    return () => element.close()
  }, [])
  useEffect(() => {
    let cancelled = false
    async function load() {
      const saved = await flush()
      if (!saved) throw new Error()
      const items = await cards()
      if (!cancelled) {
        setActive(saved)
        setList(items)
      }
    }
    load().catch(() => setError('No se pudo guardar. Descargá el editable antes de salir.')).finally(() => {
      if (!cancelled) setBusy(false)
    })
    return () => { cancelled = true }
  }, [flush])

  async function run(action: () => Promise<void>) {
    setBusy(true)
    setError('')
    try {
      await action()
    } catch (e) {
      setError(e instanceof TypeError || e instanceof SyntaxError ? 'El archivo está incompleto o tiene un formato incompatible.' :
        'No se pudo completar la operación. Revisá los recursos y el espacio disponible.')
    } finally {
      setBusy(false)
    }
  }

  async function organize(item: Card, patch: Pick<Card, 'favorite' | 'folder'>) {
    await change(item.id, p => ({ ...p!, ...patch }))
    setList(await cards())
    setMoving(null)
  }

  function switchTab(next: typeof tab) {
    setTab(next)
    setEdit(null)
    setMoving(null)
    setQuery('')
    setFolder('*')
    setFavorite(false)
  }

  async function submit() {
    const title = name.trim()
    if (!title || !edit) return
    if (edit === 'new') {
      const design = { doc: newDoc('matchday', draft.design.doc.roster), format: 'story' as const, tweaks: draft.design.tweaks }
      open(await saveNew({ ...create(title, design), folder: folder === '*' ? '' : folder }))
      return
    }
    const renamed = await change(edit.id, p => ({ ...p!, name: title }))
    if (edit.id === project.id) open(renamed)
    else {
      setList(await cards())
      setEdit(null)
    }
  }

  async function toggleTrash(item: Card) {
    const current = item.id === project.id
    const next = list.find(c => !c.trash && c.id !== item.id)
    const replacement = current ? next ? await openProject(next.id) : await saveNew(create('Nueva publicación', {
      doc: newDoc('matchday'), format: 'story', tweaks: draft.design.tweaks,
    })) : null
    await change(item.id, p => ({ ...p!, trash: !item.trash }))
    setMoving(null)
    setEdit(null)
    if (replacement) open(replacement)
    else setList(await cards())
  }

  const folders = [...new Set(list.map(c => c.folder).filter((v): v is string => !!v))].sort((a, b) => a.localeCompare(b, 'es'))
  const target = folders.find(f => normalize(f) === normalize(destination)) ?? destination.trim()
  const shown = list.filter(item => item.trash === (tab === 'trash') &&
    (!favorite || item.favorite) && (folder === '*' || folder === (item.folder ?? '')) &&
    normalize(item.name + ' ' + (item.folder ?? '')).includes(normalize(query)))
  return createPortal(
    <dialog ref={dialog} className="projects" aria-label="Mis proyectos" onCancel={e => { e.preventDefault(); if (!busy) close() }}>
      <header><h2>Mis proyectos</h2><button disabled={busy} onClick={close}>Cerrar</button></header>
      <p>Guardado automático en este navegador. Descargá un editable para conservar una copia o cambiar de equipo.</p>
      {error && <p role="alert">{error}</p>}
      <fieldset disabled={busy}>
        {!active && !busy && <button onClick={() => run(() => downloadProject(project.name, draft.design))}>Descargar editable</button>}
        {active && <>
          <nav>
            <button aria-pressed={tab === 'projects'} onClick={() => switchTab('projects')}>Diseños</button>
            <button aria-pressed={tab === 'versions'} onClick={() => switchTab('versions')}>Versiones</button>
            <button aria-pressed={tab === 'trash'} onClick={() => switchTab('trash')}>Papelera</button>
            <button className="accent" onClick={() => { setMoving(null); setEdit('new'); setName('') }}>Nuevo proyecto</button>
            <button onClick={() => input.current?.click()}>Importar editable</button>
            <input hidden ref={input} type="file" accept=".json" onChange={e => {
              const file = e.target.files?.[0]
              e.target.value = ''
              if (file) void run(async () => open(await saveNew(await importProject(file))))
            }} />
          </nav>
          {tab !== 'versions' && <div className="project-filters">
            <input type="search" aria-label="Buscar proyectos" placeholder="Buscar proyecto o carpeta" value={query} onChange={e => setQuery(e.target.value)} />
            <select aria-label="Filtrar por carpeta" value={folder} onChange={e => setFolder(e.target.value)}>
              <option value="*">Todas las carpetas</option>
              <option value="">Sin carpeta</option>
              {folders.map(f => <option key={f}>{f}</option>)}
            </select>
            <button aria-pressed={favorite} onClick={() => setFavorite(!favorite)}>Favoritos</button>
            <small role="status">{shown.length} de {list.filter(c => c.trash === (tab === 'trash')).length}</small>
          </div>}
          {moving && <form onSubmit={e => {
            e.preventDefault()
            if (target === '*') return
            void run(async () => { await organize(moving, { folder: target }); setFolder('*') })
          }}>
            <label>Mover «{moving.name}» a
              <input autoFocus list="project-folders" aria-label="Nombre de carpeta" maxLength={60} placeholder="Elegí o escribí una carpeta" value={destination} onChange={e => setDestination(e.target.value)} />
            </label>
            <datalist id="project-folders">{folders.map(f => <option value={f} key={f} />)}</datalist>
            <button className="accent" disabled={target === '*'}>{target ? 'Mover' : 'Dejar sin carpeta'}</button>
            <button type="button" onClick={() => setMoving(null)}>Cancelar</button>
          </form>}
          {edit && <form onSubmit={e => { e.preventDefault(); void run(submit) }}>
            <input autoFocus required maxLength={90} aria-label="Nombre del proyecto" placeholder="Nombre del proyecto" value={name} onChange={e => setName(e.target.value)} />
            <button className="accent" disabled={!name.trim()}>{edit === 'new' ? 'Crear' : 'Guardar nombre'}</button>
            <button type="button" onClick={() => setEdit(null)}>Cancelar</button>
          </form>}
          {tab === 'versions' ? <>
            <h3>{active.name}</h3>
            <p>Se conservan hasta 10 versiones. Al restaurar una, el diseño actual queda en el historial.</p>
            <button onClick={() => run(async () => setActive(await change(active.id, p => ({
              ...p!, versions: [{ ...snapshot(p!), date: Date.now() }, ...p!.versions].slice(0, 10),
            }))))}>Guardar versión</button>
            {active.versions.map(({ date: time, doc, format, tweaks }, i) =>
              <div className="revision" key={i}>
                {date(time)} · {postType(doc.type).label} · {FORMATS[format].label}
                <button onClick={() => run(async () => open(await change(active.id,
                  p => revise(p!, { doc, format, tweaks }, '', true))))}>Restaurar versión</button>
              </div>)}
          </> : <div className="project-grid">
            {!shown.length && <p>{tab === 'trash' && !list.some(c => c.trash) ? 'La papelera está vacía.' : 'No hay proyectos para estos filtros.'}</p>}
            {shown.map(item => <article key={item.id}>
              <div className="project-preview">{item.preview ? <img loading="lazy" decoding="async" src={item.preview} alt="" /> : 'RS'}</div>
              <div className="project-name">
                <h3>{item.name}</h3>
                {!item.trash && <button aria-label={'Favorito · ' + item.name} aria-pressed={!!item.favorite}
                  onClick={() => run(() => organize(item, { favorite: !item.favorite }))}>{item.favorite ? '★' : '☆'}</button>}
              </div>
              {item.folder && <p className="project-folder">{item.folder}</p>}
              <small>{item.id === active.id && 'En edición · '}{date(item.updated)}</small>
              <footer>
                {!item.trash && <>
                  <button className="accent" onClick={() => item.id === active.id ? close() : run(async () => open(await openProject(item.id)))}>
                    {item.id === active.id ? 'Continuar' : 'Abrir'}
                  </button>
                  <button onClick={() => run(async () => open(await saveNew({ ...create('Copia de ' + item.name, await openProject(item.id), item.preview), folder: item.folder })))}>Duplicar</button>
                  <button onClick={() => { setMoving(null); setEdit(item); setName(item.name); dialog.current?.scrollTo(0, 0) }}>Renombrar</button>
                  <button onClick={() => { setEdit(null); setMoving(item); setDestination(item.folder ?? ''); dialog.current?.scrollTo(0, 0) }}>Mover a carpeta</button>
                  <button onClick={() => run(async () => downloadProject(item.name, await openProject(item.id)))}>Descargar editable</button>
                </>}
                <button onClick={() => run(() => toggleTrash(item))}>{item.trash ? 'Recuperar' : 'Mover a papelera'}</button>
              </footer>
            </article>)}
          </div>}
        </>}
      </fieldset>
      {busy && <p role="status">Procesando…</p>}
    </dialog>, document.body)
}
