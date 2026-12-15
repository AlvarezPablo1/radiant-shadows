import type Konva from 'konva'
import { useEffect, useMemo, useRef, useState, type RefObject } from 'react'
import { change, rescue, revise, type Design, type Project } from '../projects/store'

function thumbnail(stage: Konva.Stage | null) {
  if (!stage?.width()) return ''
  const controls = stage.find('.overlay').filter(node => node.visible())
  try {
    controls.forEach(node => node.hide())
    return stage.toDataURL({ mimeType: 'image/jpeg', quality: 0.78, pixelRatio: 260 / Math.max(stage.width(), stage.height()) })
  } catch {
    return ''
  } finally {
    controls.forEach(node => node.show())
  }
}

export function useDraft(project: Project, { doc, format, tweaks }: Design, stage: RefObject<Konva.Stage | null>) {
  const [failed, setFailed] = useState(false)
  const design = useMemo(() => ({ doc, format, tweaks }), [doc, format, tweaks])
  const saved = useRef<Design | null>(null)
  const lastUpdate = useRef(project.updated)
  const timer = useRef(0)
  const flush = useMemo(() => async () => {
    clearTimeout(timer.current)
    const preview = thumbnail(stage.current)
    try {
      const p = await change(project.id, current => {
        if (current && (current.trash || current.updated !== lastUpdate.current)) throw new Error('Cambios en otra pestaña')
        return revise(current ?? project, design, preview)
      })
      lastUpdate.current = p.updated
      saved.current = design
      rescue(project.id, null)
      setFailed(false)
      return p
    } catch {
      setFailed(true)
      return null
    }
  }, [design, project, stage])
  useEffect(() => {
    timer.current = window.setTimeout(flush, 550)
    const backup = () => {
      if (saved.current !== design) rescue(project.id, design, lastUpdate.current)
    }
    window.addEventListener('pagehide', backup)
    return () => {
      clearTimeout(timer.current)
      window.removeEventListener('pagehide', backup)
    }
  }, [flush, project.id, design])
  return { failed, flush, design }
}
