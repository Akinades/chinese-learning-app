import type { ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'

/** Page banner used at the top of every main page: gradient, icon, title, optional Chinese watermark + action slot. */
export default function PageHeader({ icon: Icon, title, zh, subtitle, action }: { icon: LucideIcon; title: string; zh?: string; subtitle?: string; action?: ReactNode }) {
  return (
    <header className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#c4262f] via-vermilion to-[#7d1620] px-5 py-6 text-white shadow-lg shadow-vermilion/20 sm:px-8 sm:py-7">
      <div className="pointer-events-none absolute -right-8 -top-10 h-44 w-44 rounded-full bg-white/10 blur-2xl" />
      {zh && <span aria-hidden className="pointer-events-none absolute -bottom-6 right-4 select-none font-brush text-[7rem] leading-none text-white/10 sm:text-[9rem]">{zh}</span>}
      <div className="relative flex flex-wrap items-center gap-4">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/20 text-gold-light ring-1 ring-white/30 sm:h-14 sm:w-14"><Icon size={26} /></span>
        <div className="min-w-0 flex-1">
          <h1 className="font-hanzi text-2xl font-bold tracking-tight sm:text-3xl">{title}</h1>
          {subtitle && <p className="mt-0.5 text-sm text-white/80 sm:text-base">{subtitle}</p>}
        </div>
        {action && <div className="relative shrink-0">{action}</div>}
      </div>
    </header>
  )
}
