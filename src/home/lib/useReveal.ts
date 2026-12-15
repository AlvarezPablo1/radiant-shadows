import { useEffect, useState } from 'react'

/** true cuando terminó la animación del logo (o enseguida si no hubo animación) */
export function useReveal() {
  const [ready, setReady] = useState(false)
  useEffect(() => {
    const splash = document.getElementById('splash')
    const reveal = () => {
      document.documentElement.classList.remove('splashing')
      setReady(true)
    }
    if (splash?.dataset.play !== undefined) {
      // los textos y el nav entran justo cuando se va el fondo oscuro (76% de los 2s de index.html)
      const a = setTimeout(reveal, 1520)
      const b = setTimeout(() => splash.remove(), 2100)
      return () => {
        clearTimeout(a)
        clearTimeout(b)
      }
    }
    const raf = requestAnimationFrame(reveal)
    return () => cancelAnimationFrame(raf)
  }, [])
  return ready
}
