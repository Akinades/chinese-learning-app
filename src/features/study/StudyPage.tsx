import { useMemo, useState } from 'react'
import Py from '../../components/Py'
import { useParams, Link } from 'react-router-dom'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { createEmptyCard, fsrs, Rating, type Card, type Grade } from 'ts-fsrs'
import { api, type Reward, type UserCardRow, type Word } from '../../lib/api'
import { speak, stopSpeaking } from '../../lib/speech'
import SpeakButton from '../../components/SpeakButton'
import { useReward } from '../../components/useReward'
import { fetchCardsForWords, fetchWords } from '../decks/api'
import { useToast } from '../../components/Toast'
import Mascot from '../../components/Mascot'
import Loading from '../../components/Loading'
import { useMascot } from '../../components/MascotDock'
import { Volume2, RotateCw, PartyPopper } from 'lucide-react'
import { TopBar } from '../games/shared'

const NEW_PER_SESSION = 10
const scheduler = fsrs()

const GRADES: { rating: Grade; label: string; cls: string }[] = [
  { rating: Rating.Again, label: 'ลืม', cls: 'bg-gradient-to-br from-rose-500 to-vermilion-dark' },
  { rating: Rating.Hard, label: 'ยาก', cls: 'bg-gradient-to-br from-amber-500 to-amber-700' },
  { rating: Rating.Good, label: 'จำได้', cls: 'bg-gradient-to-br from-emerald-500 to-emerald-700' },
  { rating: Rating.Easy, label: 'ง่าย', cls: 'bg-gradient-to-br from-sky-500 to-sky-700' },
]

function rowToCard(r: UserCardRow): Card {
  return {
    due: new Date(r.due),
    stability: r.stability,
    difficulty: r.difficulty,
    elapsed_days: r.elapsed_days,
    scheduled_days: r.scheduled_days,
    learning_steps: r.learning_steps,
    reps: r.reps,
    lapses: r.lapses,
    state: r.state,
    last_review: r.last_review ? new Date(r.last_review) : undefined,
  }
}

type QueueItem = { word: Word; card: Card }

export default function StudyPage() {
  const { deckId = '' } = useParams()
  const qc = useQueryClient()
  const [index, setIndex] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const [saving, setSaving] = useState(false)
  const toast = useToast()
  const reward = useReward()
  const mascot = useMascot()
  const [pop, setPop] = useState<{ id: number; text: string } | null>(null)
  const [autoPlay, setAutoPlay] = useState(() => localStorage.getItem('autoplay') !== '0')

  const { data, isLoading } = useQuery({
    queryKey: ['study', deckId],
    queryFn: async () => {
      const words = await fetchWords(deckId)
      const cards = await fetchCardsForWords(words.map((w) => w.id))
      return { words, cards }
    },
    staleTime: Infinity, // queue is fixed for the session
  })

  const queue = useMemo<QueueItem[]>(() => {
    if (!data) return []
    const now = new Date()
    const byWord = new Map(data.cards.map((c) => [c.word_id, c]))
    const due: QueueItem[] = []
    const fresh: QueueItem[] = []
    for (const word of data.words) {
      const row = byWord.get(word.id)
      if (!row) fresh.push({ word, card: createEmptyCard(now) })
      else if (new Date(row.due) <= now) due.push({ word, card: rowToCard(row) })
    }
    return [...due, ...fresh.slice(0, NEW_PER_SESSION)]
  }, [data])

  if (isLoading) return <Loading />

  const current = queue[index]
  if (!current) {
    return (
      <div className="card-frame mx-auto max-w-md space-y-3 p-8 text-center sm:p-10">
        <Mascot mood="cheer" size={150} className="mx-auto" />
        <p className="inline-flex items-center gap-2 font-hanzi text-2xl font-bold"><PartyPopper className="text-gold" size={26} />ทบทวนครบแล้ววันนี้</p>
        <p className="text-ink/60"><span className="font-hanzi text-vermilion">做得好！</span> เก่งมาก</p>
        <Link to="/decks" className="inline-block rounded-xl bg-gradient-to-br from-vermilion to-vermilion-dark px-5 py-2.5 font-semibold text-white shadow-md shadow-vermilion/25 transition hover:-translate-y-0.5 hover:shadow-lg">กลับไปเลือกชุดคำศัพท์</Link>
      </div>
    )
  }

  async function grade(rating: Grade) {
    setSaving(true)
    const now = new Date()
    const { card } = scheduler.next(current.card, now, rating)
    let res: { reward: Reward }
    try {
      res = await api<{ reward: Reward }>(`/api/cards/${current.word.id}`, {
        method: 'PUT',
        body: {
          rating,
          due: card.due.toISOString(),
          stability: card.stability,
          difficulty: card.difficulty,
          elapsed_days: card.elapsed_days,
          scheduled_days: card.scheduled_days,
          learning_steps: card.learning_steps,
          reps: card.reps,
          lapses: card.lapses,
          state: card.state,
          last_review: now.toISOString(),
        },
      })
    } catch (err) {
      setSaving(false)
      toast('บันทึกไม่สำเร็จ: ' + (err as Error).message, 'error')
      return
    }
    setSaving(false)
    reward(res.reward)
    if (res.reward.xpGained > 0) setPop({ id: Date.now(), text: `+${res.reward.xpGained} XP` })
    if (rating === Rating.Again) mascot('ไม่เป็นไรนะ เดี๋ยวเจออีกรอบ จำให้ได้เลย!', 'sad', 2500)
    else if (rating === Rating.Easy) mascot('ง่ายเลยใช่ไหม เก่งมาก!', 'happy', 2000)
    qc.invalidateQueries({ queryKey: ['dueCount'] })
    setFlipped(false)
    setIndex((i) => i + 1)
  }

  const w = current.word
  return (
    <div className="mx-auto max-w-xl space-y-5">
      <TopBar back="/decks" backLabel="ออก" value={index} max={queue.length} label={`การ์ด ${index + 1} / ${queue.length}`} pills={
        <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-white px-3 py-1 text-sm font-semibold text-ink/70 shadow-sm ring-1 ring-gold-light">
          <input type="checkbox" className="accent-vermilion" checked={autoPlay} onChange={(e) => { setAutoPlay(e.target.checked); localStorage.setItem('autoplay', e.target.checked ? '1' : '0'); if (!e.target.checked) stopSpeaking() }} />
          <Volume2 size={14} />เล่นเสียงอัตโนมัติ
        </label>
      } />
      <div className="relative">
        {pop && <span key={pop.id} className="pointer-events-none absolute left-1/2 top-3 z-10 -translate-x-1/2 animate-xp rounded-full bg-gold px-3 py-1 text-sm font-bold text-ink shadow">{pop.text}</span>}
        <div key={index} className="flip-scene animate-rise">
          <div
            role="button" tabIndex={0} aria-label={flipped ? 'การ์ดด้านหลัง' : 'แตะเพื่อดูคำตอบ'}
            onClick={() => { if (!flipped) { setFlipped(true); if (autoPlay) speak(w.hanzi) } }}
            onKeyDown={(e) => { if ((e.key === 'Enter' || e.key === ' ') && !flipped) { e.preventDefault(); setFlipped(true); if (autoPlay) speak(w.hanzi) } }}
            className={`flip-card min-h-80 cursor-pointer outline-none ${flipped ? 'is-flipped' : ''}`}
          >
            <div className="card-frame flip-face flex min-h-80 flex-col items-center justify-center gap-2 p-8">
              <Py value={w.pinyin} className="text-2xl font-medium text-vermilion" />
              <span className="font-hanzi text-7xl font-bold sm:text-8xl">{w.hanzi}</span>
              <span className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-gold-light/40 px-3 py-1 text-sm text-ink/50"><RotateCw size={14} />แตะเพื่อพลิกดูคำตอบ</span>
            </div>
            <div className="card-frame flip-face flip-back flex flex-col items-center justify-center gap-1.5 overflow-y-auto p-6 !bg-white">
              <span className="font-hanzi text-6xl font-black">{w.hanzi}</span>
              <Py value={w.pinyin} className="rounded-full bg-vermilion/10 px-4 py-0.5 text-2xl font-medium text-vermilion" />
              <span className="font-hanzi text-xl font-semibold">{w.meaning_th}</span>
              <SpeakButton text={w.hanzi} size="lg" />
              {w.example_zh && (
                <span className="mt-2 border-t border-gold-light pt-2 text-center text-sm text-ink/60">
                  <Py text={w.example_zh} className="block text-xs text-vermilion" /><span className="font-hanzi">{w.example_zh}</span><br />{w.example_th}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
      {flipped && (
        <div className="grid grid-cols-4 gap-2">
          {GRADES.map((g, gi) => (
            <button
              key={g.rating}
              disabled={saving}
              onClick={() => grade(g.rating)}
              style={{ animationDelay: `${gi * 60}ms` }}
              className={`${g.cls} animate-bounce-in rounded-2xl py-3.5 font-semibold text-white shadow-md transition hover:-translate-y-0.5 hover:brightness-110 active:scale-95 disabled:opacity-60`}
            >
              {g.label}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
