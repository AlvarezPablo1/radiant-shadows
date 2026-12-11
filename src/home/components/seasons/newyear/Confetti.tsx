import { useEffect, useRef, useState } from 'react'
import { IS_NEW_YEAR } from '../../../lib/season'

const COLORS = ['#8e44ff', '#a970ff', '#c7a4ff', '#ffc65c', '#ffe3a3', '#ffffff']
const DURATION = 4500

// al llegar desde otra sección de la web la página viene "tapada" (clase arriving): ahí no se repite el festejo
const enteredFromOutside = !document.documentElement.classList.contains('arriving')

/** el festejo de entrada (confeti y el saludo con fuego artificial): la primera semana del año, al entrar desde afuera de la web */
export const CELEBRATE_ON_ENTRY = IS_NEW_YEAR && enteredFromOutside && !window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** Lluvia de papelitos violetas y dorados al entrar a la web (sólo la primera semana del año); dura unos segundos y desaparece */
export function Confetti() {
  const ref = useRef<HTMLCanvasElement>(null)
  const [show, setShow] = useState(CELEBRATE_ON_ENTRY)

  useEffect(() => {
    if (!show) return
    const canvas = ref.current!
    const ctx = canvas.getContext('2d')!
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    const W = window.innerWidth, H = window.innerHeight
    canvas.width = W * dpr
    canvas.height = H * dpr
    ctx.scale(dpr, dpr)

    const pieces = Array.from({ length: Math.round(Math.min(160, W / 8)) }, () => ({
      x: Math.random() * W,
      y: -20 - Math.random() * H * 0.6,
      w: 6 + Math.random() * 6,
      h: 3 + Math.random() * 4,
      vy: 2 + Math.random() * 2.5,
      sway: Math.random() * Math.PI * 2,
      spin: Math.random() * Math.PI,
      vspin: (Math.random() - 0.5) * 0.25,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
    }))

    const start = performance.now()
    let raf = 0
    const frame = (t: number) => {
      const elapsed = t - start
      // el último segundo se van desvaneciendo
      const fade = Math.min(1, (DURATION - elapsed) / 1000)
      ctx.clearRect(0, 0, W, H)
      for (const p of pieces) {
        p.y += p.vy
        p.sway += 0.04
        p.spin += p.vspin
        const x = p.x + Math.sin(p.sway) * 18
        ctx.save()
        ctx.globalAlpha = Math.max(0, fade)
        ctx.translate(x, p.y)
        ctx.rotate(p.spin)
        // el "giro" del papelito: se achica y se agranda a lo ancho
        ctx.scale(Math.cos(p.spin * 2), 1)
        ctx.fillStyle = p.color
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h)
        ctx.restore()
      }
      if (elapsed < DURATION) raf = requestAnimationFrame(frame)
      else setShow(false)
    }
    raf = requestAnimationFrame(frame)
    return () => cancelAnimationFrame(raf)
  }, [show])

  if (!show) return null
  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none fixed inset-0 z-30 size-full" />
}
