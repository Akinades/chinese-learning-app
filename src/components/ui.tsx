import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from 'react'

const variants = {
  primary: 'bg-gradient-to-r from-vermilion to-[#d6402f] text-white shadow-md shadow-vermilion/25 hover:brightness-110',
  ghost: 'border border-ink/15 bg-white text-ink/80 hover:border-vermilion/40 hover:bg-vermilion/5 hover:text-vermilion',
  danger: 'bg-ink text-white hover:bg-black',
  gold: 'bg-gradient-to-r from-gold to-[#e0b93a] text-ink shadow-md shadow-gold/30 hover:brightness-105',
}

export function Button({ variant = 'primary', className = '', shimmer, ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: keyof typeof variants; shimmer?: boolean }) {
  return (
    <button
      {...p}
      className={`rounded-xl px-5 py-2.5 font-semibold transition active:scale-95 disabled:cursor-not-allowed disabled:opacity-60 ${variants[variant]} ${shimmer ? 'shimmer' : ''} ${className}`}
    />
  )
}

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block space-y-1">
      <span className="mb-1 block text-sm font-semibold text-ink/70">{label}</span>
      {children}
    </label>
  )
}

export const Input = (p: InputHTMLAttributes<HTMLInputElement>) => <input {...p} className={`input ${p.className ?? ''}`} />
export const Select = (p: SelectHTMLAttributes<HTMLSelectElement>) => <select {...p} className={`input ${p.className ?? ''}`} />
export const Textarea = (p: TextareaHTMLAttributes<HTMLTextAreaElement>) => <textarea rows={2} {...p} className={`input ${p.className ?? ''}`} />
