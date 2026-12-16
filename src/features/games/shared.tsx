import { type ReactNode } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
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
          className={`rounded-full border px-3 py-1 text-sm font-semibold ${l === level ? 'border-vermilion bg-vermilion text-white' : 'border-gold bg-white text-ink/70 hover:bg-gold-light/30'}`}>
          {l.replace('HSK', 'HSK ')}
        </button>
      ))}
    </div>
  )
}

export function GameFrame({ title, hint, children }: { title: string; hint: string; children: ReactNode }) {
  return (
    <div className="mx-auto max-w-xl space-y-5">
      <Link to="/games" className="text-sm text-vermilion underline">← เกมทั้งหมด</Link>
      <div>
        <h1 className="font-hanzi text-3xl font-bold">{title}</h1>
        <p className="text-ink/60">{hint}</p>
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
      <Link to="/games" className="self-center text-vermilion underline">เกมอื่น</Link>
      <Button onClick={onAgain}>เล่นอีกครั้ง</Button>
    </>}>
      <div className="space-y-2 text-center">
        <Mascot mood={good ? 'cheer' : 'happy'} size={130} className="mx-auto" />
        {lines.map((l) => <p key={l} className="text-lg">{l}</p>)}
        {reward && <p className="font-hanzi text-3xl font-black text-vermilion">+{reward.xpGained} XP</p>}
      </div>
    </Modal>
  )
}
