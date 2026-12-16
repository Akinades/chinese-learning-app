import { type ReactNode } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { ChevronLeft, Sparkles, type LucideIcon } from 'lucide-react'
import { api, type Reward } from '../../lib/api'
import { fetchDecks, fetchWords } from '../decks/api'
import Modal from '../../components/Modal'
import { Button } from '../../components/ui'
import Mascot from '../../components/Mascot'

export const LEVELS = ['HSK1', 'HSK2', 'HSK3', 'HSK4', 'HSK5']

export const reportGame = (game: string, score: number, total: number) =>
  api<Reward>('/api/me/activity', { method: 'POST', body: { type: 'game', game, score, total } })

/** Level picker bound to ?level=; returns the selected level and its words. */
export function useLevelWords() {
  const [params, setParams] = useSearchParams()
  const level = LEVELS.includes(params.get('level') ?? '') ? params.get('level')! : 'HSK1'
  const { data: decks } = useQuery({ queryKey: ['decks'], queryFn: fetchDecks })
  const deck = decks?.find((d) => d.level === level)
  const { data: words, isLoading } = useQuery({
    queryKey: ['words', deck?.id], queryFn: () => fetchWords(deck!.id), enabled: !!deck, staleTime: Infinity,
  })
  const setLevel = (l: string) => setParams((p) => { p.set('level', l); return p }, { replace: true })
  return { level, setLevel, words, isLoading: isLoading || !decks }
}

export function LevelPicker({ level, onChange }: { level: string; onChange: (l: string) => void }) {
  return (
    <div className="flex flex-wrap gap-2">
      {LEVELS.map((l) => (
        <button key={l} onClick={() => onChange(l)}
          className={`rounded-full px-4 py-1.5 text-sm font-semibold transition ${l === level ? 'bg-gradient-to-br from-vermilion to-vermilion-dark text-white shadow-md shadow-vermilion/25' : 'bg-white text-ink/70 shadow-sm ring-1 ring-gold-light hover:-translate-y-0.5 hover:text-vermilion hover:ring-vermilion/40'}`}>
          {l.replace('HSK', 'HSK ')}
        </button>
      ))}
    </div>
  )
}

export function BackLink({ to, children }: { to: string; children: ReactNode }) {
  return (
    <Link to={to} className="inline-flex items-center gap-1 rounded-full bg-white py-1.5 pl-2 pr-4 text-sm font-semibold text-vermilion shadow-sm ring-1 ring-gold-light transition hover:-translate-y-0.5 hover:shadow-md">
      <ChevronLeft size={18} />{children}
    </Link>
  )
}

export function Pill({ icon: Icon, children, tone = 'plain' }: { icon?: LucideIcon; children: ReactNode; tone?: 'plain' | 'gold' | 'vermilion' }) {
  const t = tone === 'gold' ? 'bg-gold-light/50 text-amber-900 ring-gold/40' : tone === 'vermilion' ? 'bg-vermilion/10 text-vermilion ring-vermilion/20' : 'bg-white text-ink/70 ring-gold-light'
  return <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-semibold shadow-sm ring-1 ${t}`}>{Icon && <Icon size={14} />}{children}</span>
}

export function ProgressBar({ value, max }: { value: number; max: number }) {
  return (
    <div className="h-3 overflow-hidden rounded-full bg-paper-dark/70 shadow-inner">
      <div className="h-full rounded-full bg-gradient-to-r from-gold via-vermilion to-vermilion-dark transition-all duration-500" style={{ width: `${max ? Math.min(100, (value / max) * 100) : 0}%` }} />
    </div>
  )
}

/** Shared question header: back link, counter pills, progress bar. */
export function TopBar({ back, backLabel, value, max, label, pills }: { back: string; backLabel: string; value: number; max: number; label: string; pills?: ReactNode }) {
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <BackLink to={back}>{backLabel}</BackLink>
        <div className="flex flex-wrap items-center gap-2"><Pill>{label}</Pill>{pills}</div>
      </div>
      <ProgressBar value={value} max={max} />
    </div>
  )
}

/** Classes for a large answer tile in its idle / correct / wrong / dimmed state. */
export function tileState(answered: boolean, correct: boolean, picked: boolean) {
  if (!answered) return 'bg-white ring-2 ring-gold-light hover:-translate-y-0.5 hover:ring-vermilion hover:shadow-lg active:scale-[0.98]'
  if (correct) return 'animate-bounce-in bg-emerald-50 ring-2 ring-emerald-500 text-emerald-900'
  if (picked) return 'animate-shake bg-rose-50 ring-2 ring-rose-500 text-rose-900'
  return 'bg-white opacity-45 ring-2 ring-gold-light'
}

export function GameFrame({ title, zh, hint, children }: { title: string; zh?: string; hint: string; children: ReactNode }) {
  return (
    <div className="mx-auto max-w-xl space-y-5">
      <BackLink to="/games">เกมทั้งหมด</BackLink>
      <div>
        <h1 className="font-hanzi text-3xl font-bold tracking-tight">{title}{zh && <span className="ml-2 font-brush text-2xl font-normal text-gold">{zh}</span>}</h1>
        <p className="mt-1 text-ink/60">{hint}</p>
      </div>
      {children}
    </div>
  )
}

export function ResultModal({ open, title, lines, reward, good = true, onAgain, onClose }: {
  open: boolean; title: string; lines: string[]; reward: Reward | null; good?: boolean; onAgain: () => void; onClose: () => void
}) {
  return (
    <Modal open={open} title={title} onClose={onClose} footer={<>
      <Link to="/games" className="self-center rounded-full px-3 py-1.5 font-semibold text-vermilion hover:bg-vermilion/10">เกมอื่น</Link>
      <Button onClick={onAgain}>เล่นอีกครั้ง</Button>
    </>}>
      <div className="space-y-3 text-center">
        <Mascot mood={good ? 'cheer' : 'happy'} size={130} className="mx-auto" />
        <div className="flex flex-wrap justify-center gap-2">
          {lines.map((l) => <span key={l} className="rounded-full bg-paper-dark/60 px-4 py-1.5 text-base font-medium text-ink/80">{l}</span>)}
        </div>
        {reward && (
          <p className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-br from-gold-light to-gold/60 px-6 py-2 font-hanzi text-3xl font-black text-vermilion-dark shadow-sm">
            <Sparkles size={26} />+{reward.xpGained} XP
          </p>
        )}
      </div>
    </Modal>
  )
}
