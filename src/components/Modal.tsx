import { useEffect, useRef, type ReactNode } from 'react'
import { X } from 'lucide-react'
import { createPortal } from 'react-dom'

type Props = { open: boolean; title: string; onClose: () => void; children: ReactNode; footer?: ReactNode; wide?: boolean }

export default function Modal({ open, title, onClose, children, footer, wide }: Props) {
  const panel = useRef<HTMLDivElement>(null)
  // Keep the latest onClose without making the effect depend on it: parents pass a new
  // function every render, which would re-run the effect (and re-focus the first field) on each keystroke.
  const closeRef = useRef(onClose)
  closeRef.current = onClose

  useEffect(() => {
    if (!open) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && closeRef.current()
    window.addEventListener('keydown', onKey)
    // Focus the first field (or the panel itself) when opening
    const t = setTimeout(() => {
      const el = panel.current?.querySelector<HTMLElement>('input, select, textarea') ?? panel.current
      el?.focus()
    }, 30)
    return () => {
      document.body.style.overflow = prev
      window.removeEventListener('keydown', onKey)
      clearTimeout(t)
    }
  }, [open])

  if (!open) return null
  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 animate-fade bg-ink/60 backdrop-blur-sm" onClick={onClose} />
      <div
        ref={panel}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`relative max-h-[90vh] w-full animate-pop overflow-y-auto rounded-3xl bg-white shadow-2xl outline-none ring-1 ring-black/5 ${wide ? 'max-w-xl' : 'max-w-md'}`}
      >
        <div className="flex items-center justify-between gap-3 px-6 pb-2 pt-5">
          <h2 className="font-hanzi text-xl font-bold tracking-tight">{title}</h2>
          <button onClick={onClose} aria-label="ปิด" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-ink/5 text-ink/60 transition hover:bg-vermilion/10 hover:text-vermilion"><X size={18} /></button>
        </div>
        <div className="px-6 pb-5 pt-2">{children}</div>
        {footer && <div className="flex justify-end gap-2 border-t border-ink/5 bg-paper/50 px-6 py-4">{footer}</div>}
      </div>
    </div>,
    document.body,
  )
}
