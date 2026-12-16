import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from 'react'

const variants = {
  primary: 'bg-vermilion text-white hover:bg-vermilion-dark shadow',
  ghost: 'border border-vermilion/50 text-vermilion hover:bg-vermilion/10',
  danger: 'bg-ink text-white hover:bg-black',
  gold: 'bg-gold text-ink hover:brightness-95 shadow',
}

export function Button({ variant = 'primary', className = '', shimmer, ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: keyof typeof variants; shimmer?: boolean }) {
  return (
    <button
      {...p}
      className={`rounded-lg px-4 py-2 font-semibold transition active:scale-95 disabled:cursor-not-allowed disabled:opacity-60 ${variants[variant]} ${shimmer ? 'shimmer' : ''} ${className}`}
    />
  )
}

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block space-y-1">
      <span className="text-sm font-semibold text-ink/70">{label}</span>
      {children}
    </label>
  )
}

export const Input = (p: InputHTMLAttributes<HTMLInputElement>) => <input {...p} className={`input ${p.className ?? ''}`} />
export const Select = (p: SelectHTMLAttributes<HTMLSelectElement>) => <select {...p} className={`input ${p.className ?? ''}`} />
export const Textarea = (p: TextareaHTMLAttributes<HTMLTextAreaElement>) => <textarea rows={2} {...p} className={`input ${p.className ?? ''}`} />
