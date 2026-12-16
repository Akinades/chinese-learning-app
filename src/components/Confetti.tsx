import { useEffect, useRef } from 'react'

const COLORS = ['#b3202a', '#c9a227', '#e6d28a', '#f7f1e3', '#8f1820']

/** Full-screen confetti burst. Renders nothing when the user prefers reduced motion. */
export default function Confetti({ onDone }: { onDone: () => void }) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current!
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { onDone(); return }
    const ctx = canvas.getContext('2d')!
    const w = (canvas.width = window.innerWidth)
    const h = (canvas.height = window.innerHeight)
    const parts = Array.from({ length: 140 }, () => ({
      x: w / 2 + (Math.random() - 0.5) * 120,
      y: h * 0.6,
      vx: (Math.random() - 0.5) * 16,
      vy: -Math.random() * 16 - 6,
      s: 5 + Math.random() * 6,
      r: Math.random() * Math.PI,
      vr: (Math.random() - 0.5) * 0.4,
      c: COLORS[Math.floor(Math.random() * COLORS.length)],
    }))
    let frame = 0
    let raf = 0
    const tick = () => {
      ctx.clearRect(0, 0, w, h)
      for (const p of parts) {
        p.vy += 0.35; p.x += p.vx; p.y += p.vy; p.r += p.vr
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r)
        ctx.fillStyle = p.c; ctx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2)
        ctx.restore()
      }
      if (++frame < 130) raf = requestAnimationFrame(tick)
      else onDone()
    }
    tick()
    return () => cancelAnimationFrame(raf)
  }, [onDone])

  return <canvas ref={ref} className="pointer-events-none fixed inset-0 z-[5]" aria-hidden />
}
