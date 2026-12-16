import { useEffect, useRef, type ReactNode } from 'react'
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
        className={`card-frame relative max-h-[90vh] w-full animate-pop overflow-y-auto bg-paper outline-none ${wide ? 'max-w-xl' : 'max-w-md'}`}
      >
        <div className="flex items-center justify-between rounded-t-xl bg-vermilion px-5 py-3 text-white">
          <h2 className="font-hanzi text-lg font-bold">{title}</h2>
          <button onClick={onClose} aria-label="ปิด" className="rounded px-2 text-2xl leading-none hover:bg-white/20">×</button>
        </div>
        <div className="p-5">{children}</div>
        {footer && <div className="flex justify-end gap-2 border-t border-gold-light/60 px-5 py-3">{footer}</div>}
      </div>
    </div>,
    document.body,
  )
}
