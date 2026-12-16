import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import Mascot, { type Mood } from './Mascot'
import { pickTip } from '../lib/tips'
import { speak, stopSpeaking } from '../lib/speech'

type Say = (text: string, mood?: Mood, ms?: number) => void
const MascotCtx = createContext<Say>(() => {})
export const useMascot = () => useContext(MascotCtx)

type Bubble = { text: string; zh?: string; py?: string; mood: Mood; id: number }
const KEY = 'mascot-hidden'

/** Provides `useMascot().say(...)` to any component; the visible companion is <MascotDock />. */
export function MascotProvider({ children }: { children: ReactNode }) {
  const [bubble, setBubble] = useState<Bubble | null>(null)
  const [hidden, setHidden] = useState(() => localStorage.getItem(KEY) === '1')
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const seq = useRef(0)

  const show = useCallback((b: Omit<Bubble, 'id'>, ms: number) => {
    clearTimeout(timer.current)
    setBubble({ ...b, id: ++seq.current })
    timer.current = setTimeout(() => setBubble(null), ms)
  }, [])

  const say = useCallback<Say>((text, mood = 'happy', ms = 3500) => show({ text, mood }, ms), [show])

  const toggle = (h: boolean) => { setHidden(h); localStorage.setItem(KEY, h ? '1' : '0'); if (h) setBubble(null) }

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

  return (
    <MascotCtx.Provider value={say}>
      {children}
      <div className="pointer-events-none fixed bottom-3 right-3 z-40 flex flex-col items-end gap-1" data-testid="mascot-dock">
        {hidden ? (
          <button onClick={() => toggle(false)} aria-label="เรียกน้องหลงกลับมา" title="เรียกน้องหลง"
            className="pointer-events-auto flex h-11 w-11 items-center justify-center rounded-full border-2 border-gold bg-vermilion text-xl shadow-lg transition hover:scale-110">🐲</button>
        ) : (
          <>
            {bubble && (
              <div key={bubble.id} role="status" className="pointer-events-auto relative max-w-64 animate-pop rounded-2xl rounded-br-sm border-2 border-gold bg-white px-4 py-3 text-sm shadow-lg">
                <p>{bubble.text}</p>
                {bubble.zh && <p className="mt-1 font-hanzi text-lg font-bold text-vermilion">{bubble.zh}<span className="block font-sans text-xs font-normal text-ink/60">{bubble.py}</span></p>}
              </div>
            )}
            <div className="group pointer-events-auto relative">
              <button onClick={poke} aria-label="คุยกับน้องหลง" title="คลิกเพื่อฟังคำแนะนำจากน้องหลง" className="block transition-transform hover:scale-105 active:scale-95">
                <Mascot mood={bubble?.mood ?? 'idle'} size={104} />
              </button>
              <button onClick={() => toggle(true)} aria-label="ซ่อนน้องหลง" title="ซ่อน"
                className="absolute -left-1 top-0 hidden h-6 w-6 items-center justify-center rounded-full bg-ink/70 text-xs text-white group-hover:flex">×</button>
            </div>
          </>
        )}
      </div>
    </MascotCtx.Provider>
  )
}
