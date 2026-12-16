import { createContext, useContext, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { Link } from 'react-router-dom'

const CloseCtx = createContext<() => void>(() => {})

type Props = {
  /** Render the trigger; spread `props` on a <button>. */
  trigger: (props: { onClick: () => void; 'aria-haspopup': 'menu'; 'aria-expanded': boolean; ref: (el: HTMLButtonElement | null) => void }, open: boolean) => ReactNode
  children: ReactNode
  align?: 'left' | 'right'
  width?: number
}

/**
 * Dropdown menu rendered in a portal with fixed positioning, so it is never clipped by
 * `overflow-x-auto` table wrappers. Flips upwards near the bottom of the viewport.
 */
export default function Menu({ trigger, children, align = 'right', width = 200 }: Props) {
  const [open, setOpen] = useState(false)
  const btn = useRef<HTMLButtonElement | null>(null)
  const panel = useRef<HTMLDivElement>(null)
  const [pos, setPos] = useState<{ top?: number; bottom?: number; left: number } | null>(null)

  useLayoutEffect(() => {
    if (!open || !btn.current) return
    const r = btn.current.getBoundingClientRect()
    const left = align === 'right' ? Math.max(8, r.right - width) : Math.min(r.left, window.innerWidth - width - 8)
    const below = window.innerHeight - r.bottom
    setPos(below < 240 && r.top > below ? { bottom: window.innerHeight - r.top + 6, left } : { top: r.bottom + 6, left })
  }, [open, align, width])

  useEffect(() => {
    if (!open) return
    const onDown = (e: MouseEvent) => {
      const t = e.target as Node
      if (!panel.current?.contains(t) && !btn.current?.contains(t)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(false); btn.current?.focus() } }
    const close = () => setOpen(false)
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    window.addEventListener('scroll', close, true)
    window.addEventListener('resize', close)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
      window.removeEventListener('scroll', close, true)
      window.removeEventListener('resize', close)
    }
  }, [open])

  return (
    <>
      {trigger({ onClick: () => setOpen((o) => !o), 'aria-haspopup': 'menu', 'aria-expanded': open, ref: (el) => { btn.current = el } }, open)}
      {open && pos && createPortal(
        <div
          ref={panel}
          role="menu"
          style={{ position: 'fixed', top: pos.top, bottom: pos.bottom, left: pos.left, width }}
          className="card-frame z-[55] animate-pop overflow-hidden !bg-paper py-1"
        >
          <CloseCtx.Provider value={() => setOpen(false)}>{children}</CloseCtx.Provider>
        </div>,
        document.body,
      )}
    </>
  )
}

const itemCls = (danger?: boolean) =>
  `flex w-full items-center gap-2 px-4 py-2 text-left text-sm transition hover:bg-vermilion/10 disabled:opacity-40 ${danger ? 'text-vermilion' : 'text-ink'}`

export function MenuItem({ onClick, to, danger, disabled, keepOpen, children }: { onClick?: () => void; to?: string; danger?: boolean; disabled?: boolean; keepOpen?: boolean; children: ReactNode }) {
  const close = useContext(CloseCtx)
  if (to) return <Link to={to} role="menuitem" onClick={close} className={itemCls(danger)}>{children}</Link>
  return <button type="button" role="menuitem" disabled={disabled} onClick={() => { if (!keepOpen) close(); onClick?.() }} className={itemCls(danger)}>{children}</button>
}

export const MenuDivider = () => <div className="my-1 border-t border-gold-light/60" role="separator" />

/** Three-dots (⋮) trigger for row actions in tables/cards. */
export function KebabMenu({ children, label = 'จัดการ' }: { children: ReactNode; label?: string }) {
  return (
    <Menu width={190} trigger={({ ref, ...p }, open) => (
      <button ref={ref} {...p} aria-label={label} title={label}
        className={`inline-flex h-9 w-9 items-center justify-center rounded-full text-xl leading-none transition hover:bg-vermilion/10 ${open ? 'bg-vermilion/10 text-vermilion' : 'text-ink/60'}`}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden><circle cx="12" cy="5" r="2.2" /><circle cx="12" cy="12" r="2.2" /><circle cx="12" cy="19" r="2.2" /></svg>
      </button>
    )}>{children}</Menu>
  )
}
