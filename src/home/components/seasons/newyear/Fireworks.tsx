import { useEffect, useRef } from 'react'
import { IS_NEW_YEAR } from '../../../lib/season'

const COLORS = ['#a970ff', '#c7a4ff', '#ffc65c', '#ffe3a3', '#ff6fb5', '#ffffff']

interface Spark {
  x: number
  y: number
  vx: number
  vy: number
  life: number
  color: string
}
interface Rocket {
  x: number
  y: number
  vy: number
  top: number
  color: string
}

/**
 * Fuegos artificiales detrás del título del héroe (sólo la primera semana del año).
 * Al entrar hay una ráfaga corta y después sale uno cada tanto; se pausan si la pestaña no se ve.
 */
export function Fireworks() {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    if (!IS_NEW_YEAR || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const canvas = ref.current!
    const ctx = canvas.getContext('2d')!
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    let W = 0, H = 0
    const resize = () => {
      W = canvas.clientWidth
      H = canvas.clientHeight
      canvas.width = W * dpr
      canvas.height = H * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()
    window.addEventListener('resize', resize)

    const rockets: Rocket[] = []
    const sparks: Spark[] = []
    const pick = () => COLORS[Math.floor(Math.random() * COLORS.length)]
    const launch = () =>
      rockets.push({ x: W * (0.12 + Math.random() * 0.76), y: H, vy: -(H / 75 + Math.random() * 3), top: H * (0.14 + Math.random() * 0.3), color: pick() })
    const burst = (r: Rocket) => {
      const n = 46 + Math.floor(Math.random() * 24)
      const speed = 2.2 + Math.random() * 1.6
      const second = pick()
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2
        const s = speed * (0.55 + Math.random() * 0.45)
        sparks.push({ x: r.x, y: r.y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 1, color: i % 3 ? r.color : second })
      }
    }

    // ráfaga de entrada y después uno cada 2,5 a 5 segundos
    const timers = [300, 750, 1200, 1700].map((t) => setTimeout(launch, t))
    let next = setTimeout(function again() {
      if (!document.hidden) launch()
      next = setTimeout(again, 2500 + Math.random() * 2500)
    }, 3500)

    let raf = 0
    const frame = () => {
      ctx.globalCompositeOperation = 'destination-out'
      ctx.fillStyle = 'rgba(0,0,0,0.22)'
      ctx.fillRect(0, 0, W, H)
      ctx.globalCompositeOperation = 'lighter'
      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i]
        r.y += r.vy
        r.vy *= 0.985
        ctx.fillStyle = r.color
        ctx.fillRect(r.x - 1, r.y, 2, 6)
        if (r.y <= r.top || r.vy > -1.2) {
          burst(r)
          rockets.splice(i, 1)
        }
      }
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i]
        s.x += s.vx
        s.y += s.vy
        s.vx *= 0.975
        s.vy = s.vy * 0.975 + 0.035
        s.life -= 0.011
        if (s.life <= 0) {
          sparks.splice(i, 1)
          continue
        }
        ctx.globalAlpha = s.life
        ctx.fillStyle = s.color
        ctx.beginPath()
        ctx.arc(s.x, s.y, 1.6, 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.globalAlpha = 1
      raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)
    return () => {
      cancelAnimationFrame(raf)
      timers.forEach(clearTimeout)
      clearTimeout(next)
      window.removeEventListener('resize', resize)
    }
  }, [])

  if (!IS_NEW_YEAR) return null
  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none absolute inset-0 size-full opacity-85" />
}
