import { useEffect, useRef, useState } from 'react'

/** Animates a number from its previous value to `target` (ease-out). Jumps instantly under reduced motion. */
export function useCountUp(target: number | undefined, ms = 800): number {
  const [value, setValue] = useState(0)
  const from = useRef(0)

  useEffect(() => {
    if (target === undefined) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setValue(target); return }
    const start = performance.now()
    const a = from.current
    let raf = 0
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / ms)
      const v = Math.round(a + (target - a) * (1 - (1 - t) ** 3))
      setValue(v)
      from.current = v
      if (t < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [target, ms])

  return value
}
