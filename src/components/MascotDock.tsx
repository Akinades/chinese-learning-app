import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { DragonIcon } from './art'
import Mascot, { type Mood } from './Mascot'
import { pickTip } from '../lib/tips'
import { speak, stopSpeaking } from '../lib/speech'

type Say = (text: string, mood?: Mood, ms?: number) => void
const MascotCtx = createContext<Say>(() => {})
export const useMascot = () => useContext(MascotCtx)

type Bubble = { text: string; zh?: string; py?: string; mood: Mood; id: number }
const KEY = 'mascot-hidden'
const POS = 'mascot-pos'
type Pos = { x: number; y: number } // offset from the default bottom-right corner (px, negative = left/up)

/** Provides `useMascot().say(...)` to any component; the visible companion is <MascotDock />. */
export function MascotProvider({ children }: { children: ReactNode }) {
  const [bubble, setBubble] = useState<Bubble | null>(null)
  const [hidden, setHidden] = useState(() => localStorage.getItem(KEY) === '1')
  const [pos, setPos] = useState<Pos>(() => { try { return JSON.parse(localStorage.getItem(POS) ?? '') } catch { return { x: 0, y: 0 } } })
  const dockSize = typeof window !== 'undefined' && window.innerWidth < 640 ? 96 : 112
  const dock = useRef<HTMLDivElement>(null)
  const drag = useRef<{ sx: number; sy: number; ox: number; oy: number; moved: boolean } | null>(null)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const seq = useRef(0)

  const show = useCallback((b: Omit<Bubble, 'id'>, ms: number) => {
    clearTimeout(timer.current)
    setBubble({ ...b, id: ++seq.current })
    timer.current = setTimeout(() => setBubble(null), ms)
  }, [])

  const say = useCallback<Say>((text, mood = 'happy', ms = 3500) => show({ text, mood }, ms), [show])

  const toggle = (h: boolean) => { setHidden(h); localStorage.setItem(KEY, h ? '1' : '0'); if (h) setBubble(null) }

  function clamp(p: Pos): Pos {
    const el = dock.current
    if (!el) return p
    const r = el.getBoundingClientRect()
    // r already includes the current offset; compute the allowed range from the base position
    const baseL = r.left - pos.x, baseT = r.top - pos.y
    return {
      x: Math.min(0, Math.max(8 - baseL, p.x)),
      y: Math.min(0, Math.max(8 - baseT, p.y)),
    }
  }
  const onDown = (e: React.PointerEvent) => {
    drag.current = { sx: e.clientX, sy: e.clientY, ox: pos.x, oy: pos.y, moved: false }
    ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
  }
  const onMove = (e: React.PointerEvent) => {
    const d = drag.current
    if (!d) return
    const dx = e.clientX - d.sx, dy = e.clientY - d.sy
    if (!d.moved && Math.hypot(dx, dy) < 6) return
    d.moved = true
    setPos(clamp({ x: d.ox + dx, y: d.oy + dy }))
  }
  const onUp = () => {
    const d = drag.current
    drag.current = null
    if (d?.moved) setPos((p) => { localStorage.setItem(POS, JSON.stringify(p)); return p })
    else poke()
  }

  const closeBubble = () => { clearTimeout(timer.current); stopSpeaking(); setBubble(null) }

  async function poke() {
    const tip = pickTip()
    show({ text: tip.text, zh: tip.zh, py: tip.py, mood: tip.zh ? 'talk' : 'happy' }, tip.zh ? 9000 : 6000)
    if (tip.zh) {
      const id = seq.current
      await speak(tip.zh, { rate: 0.8 })
      setBubble((b) => (b && b.id === id ? { ...b, mood: 'happy' } : b))
    }
  }

  useEffect(() => () => { clearTimeout(timer.current); stopSpeaking() }, [])
  // keep a saved position on screen after a resize / rotation
  useEffect(() => {
    const fix = () => setPos((p) => { const c = clamp(p); return c.x === p.x && c.y === p.y ? p : c })
    fix(); window.addEventListener('resize', fix)
    return () => window.removeEventListener('resize', fix)
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <MascotCtx.Provider value={say}>
      {children}
      <div ref={dock} style={{ transform: `translate(${pos.x}px, ${pos.y}px)` }} className="pointer-events-none fixed bottom-24 right-3 z-40 sm:bottom-3 flex flex-col items-end gap-1" data-testid="mascot-dock">
        {hidden ? (
          <button onClick={() => toggle(false)} aria-label="เรียกน้องหลงกลับมา" title="เรียกน้องหลง"
            className="pointer-events-auto flex h-11 w-11 items-center justify-center rounded-full border-2 border-gold bg-vermilion text-xl shadow-lg transition hover:scale-110"><DragonIcon className="h-9 w-9" /></button>
        ) : (
          <>
            {bubble && (
              <div key={bubble.id} role="status" className="pointer-events-auto relative max-w-64 animate-pop rounded-2xl rounded-br-sm border-2 border-gold bg-white px-4 py-3 text-sm shadow-lg">
                <button onClick={closeBubble} aria-label="ปิดข้อความ" className="absolute -right-2 -top-2 flex h-7 w-7 items-center justify-center rounded-full bg-ink/80 text-sm text-white shadow">×</button>
                <p className="pr-3">{bubble.text}</p>
                {bubble.zh && <p className="mt-1 font-hanzi text-lg font-bold text-vermilion">{bubble.zh}<span className="block font-sans text-xs font-normal text-ink/60">{bubble.py}</span></p>}
              </div>
            )}
            <div className="group pointer-events-auto relative">
              <button onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={() => { drag.current = null }}
                aria-label="คุยกับน้องหลง (ลากเพื่อย้ายตำแหน่ง)" title="คลิกเพื่อฟังคำแนะนำ · ลากเพื่อย้าย" style={{ touchAction: 'none' }}
                className="block cursor-grab transition-transform hover:scale-105 active:scale-95 active:cursor-grabbing">
                <Mascot mood={bubble?.mood ?? 'idle'} size={dockSize} />
              </button>
            </div>
          </>
        )}
      </div>
    </MascotCtx.Provider>
  )
}
