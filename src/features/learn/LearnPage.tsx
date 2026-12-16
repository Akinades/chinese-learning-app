import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { createEmptyCard, fsrs, Rating, State, type Card, type Grade } from 'ts-fsrs'
import { ArrowRight, Eye, Headphones, Keyboard, PartyPopper, Sparkles, Zap } from 'lucide-react'
import { api, type Reward, type UserCardRow, type Word } from '../../lib/api'
import { shuffle } from '../../lib/util'
import { fetchCardsForWords, fetchWords } from '../decks/api'
import { useReward } from '../../components/useReward'
import { useToast } from '../../components/Toast'
import Loading from '../../components/Loading'
import Mascot from '../../components/Mascot'
import Py from '../../components/Py'
import SpeakButton from '../../components/SpeakButton'
import { Button } from '../../components/ui'
import { TopBar } from '../games/shared'
import ExerciseRunner from '../lessons/ExerciseRunner'
import { useHideDock } from '../../lib/useHideDock'
import { withAnswer, type Question } from '../lessons/exercises'

const NEW_PER_ROUND = 6
const REVIEW_PER_ROUND = 4
const scheduler = fsrs()

function rowToCard(r: UserCardRow): Card {
  return {
    due: new Date(r.due), stability: r.stability, difficulty: r.difficulty, elapsed_days: r.elapsed_days,
    scheduled_days: r.scheduled_days, learning_steps: r.learning_steps, reps: r.reps, lapses: r.lapses,
    state: r.state, last_review: r.last_review ? new Date(r.last_review) : undefined,
  }
}

type Item = { word: Word; card: Card; isNew: boolean }

/** Escalating difficulty: recognise meaning → listen / fill the blank → type the pinyin. New words get every stage; reviews skip the easiest. */
function buildRound(items: Item[], pool: Word[]): Question[] {
  const s1: Question[] = [], s2: Question[] = [], s3: Question[] = []
  for (const { word: w, isNew } of items) {
    if (isNew) {
      const { options, answer } = withAnswer(w.meaning_th, pool.map((p) => p.meaning_th))
      s1.push({ kind: 'choice', wordId: w.id, prompt: 'คำนี้แปลว่าอะไร?', big: w.hanzi, hint: w.pinyin, speak: w.hanzi, options, answer })
    }
    const l = withAnswer(w.hanzi, pool.map((p) => p.hanzi))
    s2.push({ kind: 'choice', wordId: w.id, prompt: 'ฟังแล้วเลือกตัวอักษรที่ได้ยิน', speak: w.hanzi, options: l.options, answer: l.answer, optionClass: 'font-hanzi text-3xl font-bold' })
    if (w.example_zh && w.example_zh.includes(w.hanzi)) {
      const c = withAnswer(w.hanzi, pool.map((p) => p.hanzi))
      s2.push({ kind: 'choice', wordId: w.id, prompt: 'เติมคำในประโยค', big: w.example_zh.replace(w.hanzi, '＿＿'), hint: w.example_th ?? undefined, speak: w.example_zh, options: c.options, answer: c.answer, optionClass: 'font-hanzi text-3xl font-bold' })
    }
    s3.push({ kind: 'type', wordId: w.id, prompt: 'พิมพ์พินอินของคำนี้', big: w.hanzi, hint: w.meaning_th, speak: w.hanzi, answer: w.pinyin })
  }
  return [...shuffle(s1), ...shuffle(s2), ...shuffle(s3)]
}

function ratingFor(item: Item, misses: number): Grade {
  if (misses === 0) return item.card.state === State.Review && item.card.reps >= 3 ? Rating.Easy : Rating.Good
  return misses === 1 ? Rating.Hard : Rating.Again
}

export default function LearnPage() {
  const { deckId = '' } = useParams()
  const qc = useQueryClient()
  const reward = useReward()
  const toast = useToast()
  const [round, setRound] = useState(0)
  const [stage, setStage] = useState<'intro' | 'practice' | 'saving' | 'summary'>('intro')
  const [introIdx, setIntroIdx] = useState(0)
  const [summary, setSummary] = useState<{ xp: number; results: { word: Word; misses: number }[] } | null>(null)
  const misses = useRef(new Map<string, number>())
  useHideDock()
  useEffect(() => { document.body.setAttribute('data-hide-nav', ''); return () => document.body.removeAttribute('data-hide-nav') }, [])

  const { data, isLoading } = useQuery({
    queryKey: ['learn', deckId, round],
    queryFn: async () => {
      const words = await fetchWords(deckId)
      const cards = await fetchCardsForWords(words.map((w) => w.id))
      return { words, cards }
    },
    staleTime: Infinity, gcTime: 0,
  })

  const plan = useMemo(() => {
    if (!data) return null
    const now = new Date()
    const byWord = new Map(data.cards.map((c) => [c.word_id, c]))
    const fresh: Item[] = [], due: Item[] = []
    for (const word of data.words) {
      const row = byWord.get(word.id)
      if (!row) fresh.push({ word, card: createEmptyCard(now), isNew: true })
      else if (new Date(row.due) <= now) due.push({ word, card: rowToCard(row), isNew: false })
    }
    const items = [...fresh.slice(0, NEW_PER_ROUND), ...due.slice(0, REVIEW_PER_ROUND)]
    return { items, newItems: items.filter((i) => i.isNew), questions: buildRound(items, data.words), remainingNew: fresh.length - Math.min(fresh.length, NEW_PER_ROUND) }
  }, [data])

  if (isLoading || !plan) return <Loading />

  if (plan.items.length === 0 && stage !== 'summary') {
    return (
      <div className="card-frame mx-auto max-w-md space-y-3 p-8 text-center">
        <Mascot mood="cheer" size={140} className="mx-auto" />
        <p className="inline-flex items-center gap-2 font-hanzi text-2xl font-bold"><PartyPopper className="text-gold" size={24} />ครบแล้วสำหรับตอนนี้</p>
        <p className="text-sm text-ink/60">ไม่มีคำใหม่หรือคำที่ถึงเวลาทบทวน ลองเรียนบทเรียนเพิ่มเพื่อปลดล็อกคำศัพท์ใหม่ หรือกลับมาทบทวนทีหลังนะ</p>
        <div className="flex flex-wrap justify-center gap-2 pt-1">
          <Link to="/lessons" className="rounded-xl bg-gradient-to-br from-vermilion to-vermilion-dark px-5 py-2.5 font-semibold text-white shadow-md shadow-vermilion/25">ไปบทเรียน</Link>
          <Link to="/decks" className="rounded-xl px-5 py-2.5 font-semibold text-ink/70 ring-1 ring-ink/15">กลับ</Link>
        </div>
      </div>
    )
  }

  function startPractice() { misses.current = new Map(); setStage('practice') }

  async function finish() {
    setStage('saving')
    const now = new Date()
    let xp = 0
    const last: Reward[] = []
    const results: { word: Word; misses: number }[] = []
    try {
      for (const it of plan!.items) {
        const m = misses.current.get(it.word.id) ?? 0
        const rating = ratingFor(it, m)
        const { card } = scheduler.next(it.card, now, rating)
        const res = await api<{ reward: Reward }>(`/api/cards/${it.word.id}`, {
          method: 'PUT',
          body: {
            rating, due: card.due.toISOString(), stability: card.stability, difficulty: card.difficulty,
            elapsed_days: card.elapsed_days, scheduled_days: card.scheduled_days, learning_steps: card.learning_steps,
            reps: card.reps, lapses: card.lapses, state: card.state, last_review: now.toISOString(),
          },
        })
        xp += res.reward.xpGained
        last.push(res.reward)
        results.push({ word: it.word, misses: m })
      }
    } catch (e) {
      toast('บันทึกไม่สำเร็จ: ' + (e as Error).message, 'error')
    }
    if (last.length) {
      const final = last[last.length - 1]
      reward({ ...final, xpGained: xp, leveledUp: last.some((r) => r.leveledUp), streakIncreased: last.some((r) => r.streakIncreased), unlocked: last.flatMap((r) => r.unlocked) })
    }
    qc.invalidateQueries({ queryKey: ['dueCount'] })
    setSummary({ xp, results })
    setStage('summary')
  }

  function nextRound() {
    misses.current = new Map()
    setSummary(null); setIntroIdx(0); setStage('intro'); setRound((r) => r + 1)
  }

  // ---- summary
  if (stage === 'summary' && summary) {
    const perfect = summary.results.filter((r) => r.misses === 0).length
    return (
      <div className="mx-auto max-w-lg space-y-4">
        <div className="card-frame space-y-3 p-6 text-center">
          <Mascot mood={perfect === summary.results.length ? 'cheer' : 'happy'} size={130} className="mx-auto" />
          <h1 className="font-hanzi text-2xl font-bold">จบรอบแล้ว!</h1>
          <p className="text-ink/60">จำได้คล่อง {perfect} / {summary.results.length} คำ{summary.xp > 0 && <> · <span className="font-semibold text-gold">+{summary.xp} XP</span></>}</p>
          <ul className="divide-y divide-gold-light/60 rounded-xl bg-white text-left ring-1 ring-gold-light">
            {summary.results.map((r) => (
              <li key={r.word.id} className="flex items-center gap-3 px-3 py-2">
                <span className="font-hanzi text-2xl font-bold">{r.word.hanzi}</span>
                <span className="min-w-0 flex-1"><Py value={r.word.pinyin} as="span" className="block text-xs text-vermilion" /><span className="block truncate text-sm">{r.word.meaning_th}</span></span>
                <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${r.misses === 0 ? 'bg-emerald-100 text-emerald-700' : r.misses === 1 ? 'bg-amber-100 text-amber-700' : 'bg-rose-100 text-rose-700'}`}>{r.misses === 0 ? 'แม่น' : r.misses === 1 ? 'เกือบแล้ว' : 'ต้องทบทวน'}</span>
              </li>
            ))}
          </ul>
          <p className="text-xs text-ink/50">คำที่พลาดจะวนมาให้ทบทวนเร็วขึ้นอัตโนมัติ</p>
          <div className="flex flex-wrap justify-center gap-2 pt-1">
            <Button onClick={nextRound}>รอบต่อไป <ArrowRight size={16} className="ml-1 inline" /></Button>
            <Link to="/decks" className="rounded-xl px-5 py-2.5 font-semibold text-ink/70 ring-1 ring-ink/15">กลับ</Link>
          </div>
        </div>
      </div>
    )
  }

  // ---- intro (new words only)
  if (stage === 'intro' && plan.newItems.length > 0) {
    const w = plan.newItems[introIdx].word
    const last = introIdx + 1 >= plan.newItems.length
    return (
      <div className="mx-auto max-w-xl space-y-5">
        <TopBar back="/decks" backLabel="ออก" value={introIdx} max={plan.newItems.length} label={`คำใหม่ ${introIdx + 1} / ${plan.newItems.length}`} pills={<span className="inline-flex items-center gap-1 text-sm font-semibold text-vermilion"><Eye size={14} />ดูและฟัง</span>} />
        <div key={w.id} className="card-frame animate-rise flex flex-col items-center gap-2 p-8 text-center">
          <Py value={w.pinyin} className="text-2xl font-medium text-vermilion" />
          <span className="font-hanzi text-7xl font-black sm:text-8xl">{w.hanzi}</span>
          <span className="font-hanzi text-xl font-semibold">{w.meaning_th}</span>
          <SpeakButton text={w.hanzi} size="lg" />
          {w.example_zh && (
            <span className="mt-3 w-full border-t border-gold-light pt-3 text-sm text-ink/60">
              <Py text={w.example_zh} className="block text-xs text-vermilion" /><span className="font-hanzi text-base">{w.example_zh}</span><br />{w.example_th}
              <span className="mt-1 block"><SpeakButton text={w.example_zh} /></span>
            </span>
          )}
        </div>
        <div className="flex justify-between gap-2">
          <Button variant="ghost" disabled={introIdx === 0} onClick={() => setIntroIdx(introIdx - 1)}>ย้อนกลับ</Button>
          {last
            ? <Button onClick={startPractice}>เริ่มฝึก <Zap size={16} className="ml-1 inline" /></Button>
            : <Button onClick={() => setIntroIdx(introIdx + 1)}>คำต่อไป <ArrowRight size={16} className="ml-1 inline" /></Button>}
        </div>
      </div>
    )
  }

  // a review-only round has no intro and falls straight through to practice

  if (stage === 'saving') return <Loading />

  // ---- practice
  return (
    <div className="mx-auto max-w-xl space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
        <span className="inline-flex items-center gap-1.5 font-semibold text-vermilion"><Sparkles size={15} />รอบฝึก · {plan.newItems.length} คำใหม่ + {plan.items.length - plan.newItems.length} ทบทวน</span>
        <span className="inline-flex items-center gap-2 text-ink/45"><Headphones size={14} /><Keyboard size={14} />ฟัง · พิมพ์พินอิน</span>
      </div>
      <ExerciseRunner
        key={round}
        questions={plan.questions}
        onAnswer={(q, ok, firstTry) => {
          if (!ok && firstTry && 'wordId' in q && q.wordId) misses.current.set(q.wordId, (misses.current.get(q.wordId) ?? 0) + 1)
        }}
        onFinish={finish}
      />
    </div>
  )
}
