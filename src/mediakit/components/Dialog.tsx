import { useLayoutEffect, useRef, type ReactNode } from 'react'

/** El diálogo nativo mantiene el foco dentro y lo devuelve al control de origen. */
export function Dialog({ titleId, onClose, children, small }: {
  titleId: string; onClose: () => void; children: ReactNode; small?: boolean
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const outside = useRef(false)
  useLayoutEffect(() => {
    const dialog = ref.current!
    dialog.showModal()
    return () => dialog.close()
  }, [])
  return (
    <dialog ref={ref} className="editor-dialog" aria-labelledby={titleId}
      onCancel={e => { e.preventDefault(); onClose() }}
      onPointerDown={e => { outside.current = e.target === e.currentTarget }}
      onPointerUp={e => { if (outside.current && e.target === e.currentTarget) onClose() }}>
      <div className={small ? 'modal small' : 'modal'}>{children}</div>
    </dialog>
  )
}
