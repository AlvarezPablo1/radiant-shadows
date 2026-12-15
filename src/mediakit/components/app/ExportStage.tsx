import Konva from 'konva'
import { useEffect, useRef } from 'react'
import type { BgRecipe, FormatId, ImageLayer, Layer } from '../../types'
import { FORMATS } from '../../types'
import { fitX, NEWS_SIZES, type NewsSize } from '../../data/newsSizes'
import { CanvasStage } from '../CanvasStage'

interface Props {
  fmt: FormatId
  layers: Layer[]
  mime: string
  bg: BgRecipe
  values: Record<string, string>
  imageFor: (l: ImageLayer) => string | undefined
  reject: (error: Error) => void
  onDone: (url: string) => void
  /** tamaño de noticia de la web: el diseño de X entero y centrado, con el fondo al tamaño completo */
  size?: NewsSize
}

/** lienzo oculto a tamaño real: cuando termina de pintar devuelve la imagen (sin guías ni selección); también arma los tamaños de noticia */
export function ExportStage(p: Props) {
  const ref = useRef<Konva.Stage>(null)
  const { w, h } = p.size ? NEWS_SIZES[p.size] : FORMATS[p.fmt]
  useEffect(() => {
    const expected = 1 + p.layers.filter((l) => l.visible && l.type === 'image' && p.imageFor(l)).length
    let frame = 0
    const timeout = window.setTimeout(() => {
      cancelAnimationFrame(frame)
      p.reject(new Error('El lienzo no terminó de cargar'))
    }, 15000)
    const capture = () => {
      const stage = ref.current
      // Las imágenes y el fondo se incorporan a Konva en renders independientes.
      if (!stage || stage.find('Image').length < expected || document.fonts.status === 'loading') {
        frame = requestAnimationFrame(capture)
        return
      }
      clearTimeout(timeout)
      try {
        stage.draw()
        const url = stage.toDataURL({ pixelRatio: 1, mimeType: p.mime, quality: 0.95 })
        if (!url || url === 'data:,') throw new Error('Lienzo vacío')
        p.onDone(url)
      } catch (error) {
        p.reject(error as Error)
      }
    }
    frame = requestAnimationFrame(capture)
    return () => {
      clearTimeout(timeout)
      cancelAnimationFrame(frame)
    }
  }, [p])
  return <CanvasStage ref={ref} width={w} height={h} scale={1} bg={p.bg} layers={p.layers} values={p.values} imageFor={p.imageFor} selection={[]} onSelect={() => {}} onChange={() => {}} interactive={false} content={p.size ? fitX(w, h) : undefined} />
}
