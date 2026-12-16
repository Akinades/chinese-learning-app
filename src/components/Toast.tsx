import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from 'react'

type Kind = 'success' | 'error'
type Item = { id: number; kind: Kind; text: string }
const ToastCtx = createContext<(text: string, kind?: Kind) => void>(() => {})

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<Item[]>([])
  const next = useRef(0)
  const push = useCallback((text: string, kind: Kind = 'success') => {
    const id = next.current++
    setItems((l) => [...l, { id, kind, text }])
    setTimeout(() => setItems((l) => l.filter((i) => i.id !== id)), 3500)
  }, [])

  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div className="pointer-events-none fixed right-4 top-4 z-[60] flex w-72 flex-col gap-2">
        {items.map((i) => (
          <div
            key={i.id}
            role="status"
            className={`pointer-events-auto animate-toast rounded-lg border-l-4 bg-white px-4 py-3 text-sm shadow-lg ${
              i.kind === 'success' ? 'border-gold' : 'border-vermilion'
            }`}
          >
            <span className="mr-2">{i.kind === 'success' ? '✓' : '⚠'}</span>{i.text}
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  )
}

export const useToast = () => useContext(ToastCtx)
