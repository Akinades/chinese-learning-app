import { useEffect, useState, type FormEvent } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { api, type Dashboard as Data, type LessonSummary } from '../../lib/api'
import { fetchDueCount, fetchWords } from './api'
import { useAuth } from '../auth/AuthContext'
import { InkMountains, Lantern } from '../../components/art'
import ProgressRing from '../../components/ProgressRing'
import XpBar from '../../components/XpBar'
import SpeakButton from '../../components/SpeakButton'
import Modal from '../../components/Modal'
import { Button, Field, Input } from '../../components/ui'
import { useToast } from '../../components/Toast'
import Mascot, { type Mood } from '../../components/Mascot'
import { useCountUp } from '../../lib/useCountUp'
import { useHideDock } from '../../lib/useHideDock'

const PHRASES = [
  { zh: '学而时习之', py: 'xué ér shí xí zhī', th: 'เรียนแล้วหมั่นทบทวน' },
  { zh: '温故而知新', py: 'wēn gù ér zhī xīn', th: 'ทบทวนของเก่า เรียนรู้สิ่งใหม่' },
  { zh: '三人行，必有我师', py: 'sān rén xíng, bì yǒu wǒ shī', th: 'เดินสามคน ย่อมมีครูของเรา' },
  { zh: '不积跬步，无以至千里', py: 'bù jī kuǐ bù, wú yǐ zhì qiān lǐ', th: 'ไม่สะสมก้าวเล็ก ย่อมไปไม่ถึงพันลี้' },
]
const DAYS = ['อา', 'จ', 'อ', 'พ', 'พฤ', 'ศ', 'ส']

const ACTIONS = [
  { to: '/decks', zh: '复习', label: 'ทบทวนการ์ด' },
  { to: '/lessons', zh: '对话', label: 'บทสนทนา' },
  { to: '/games', zh: '游戏', label: 'เกม' },
  { to: '/achievements', zh: '成就', label: 'ตราความสำเร็จ' },
]

export default function Dashboard() {
  const { user } = useAuth()
  useHideDock()
  const qc = useQueryClient()
  const toast = useToast()
  const { data: due } = useQuery({ queryKey: ['dueCount'], queryFn: fetchDueCount })
  const { data: lessons } = useQuery({ queryKey: ['lessons'], queryFn: () => api<LessonSummary[]>('/api/lessons') })
  const nextLesson = lessons?.find((l) => !l.done && !l.locked)
  const doneCount = lessons?.filter((l) => l.done).length ?? 0
  const { data } = useQuery({ queryKey: ['dashboard'], queryFn: () => api<Data>('/api/me/dashboard') })
  const day = Math.floor(Date.now() / 86_400_000)
  const phrase = PHRASES[day % PHRASES.length]

  // Word of the day: rotate through levels/words by date
  const wotdDeck = data?.levels.filter((l) => l.total > 0)[day % Math.max(1, data.levels.filter((l) => l.total > 0).length)]
  const { data: wotdWords } = useQuery({ queryKey: ['words', wotdDeck?.deckId], queryFn: () => fetchWords(wotdDeck!.deckId), enabled: !!wotdDeck, staleTime: Infinity })
  const wotd = wotdWords?.length ? wotdWords[day % wotdWords.length] : undefined

  const [goalOpen, setGoalOpen] = useState(false)
  const [goal, setGoal] = useState('20')
  const saveGoal = useMutation({
    mutationFn: () => api('/api/me/goal', { method: 'PATCH', body: { dailyGoal: Number(goal) } }),
    onSuccess: () => { toast('ตั้งเป้าหมายใหม่แล้ว'); setGoalOpen(false); qc.invalidateQueries({ queryKey: ['dashboard'] }) },
    onError: (e: Error) => toast(e.message, 'error'),
  })
  const onGoal = (e: FormEvent) => { e.preventDefault(); saveGoal.mutate() }

  const p = data?.progress
  const xpN = useCountUp(p?.xp)
  const todayN = useCountUp(data?.today)
  const dueN = useCountUp(due)
  // Let bars/ring start at 0 and grow once data is on screen
  const [ready, setReady] = useState(false)
  useEffect(() => { if (!data) return; const t = setTimeout(() => setReady(true), 80); return () => clearTimeout(t) }, [data])

  const goalDone = !!data && !!p && data.today >= p.dailyGoal
  const hint: { text: string; mood: Mood } = !data ? { text: 'สวัสดี! เริ่มเรียนกันเลย', mood: 'wave' }
    : goalDone ? { text: 'ครบเป้าหมายวันนี้แล้ว เก่งมาก!', mood: 'cheer' }
    : (due ?? 0) > 0 ? { text: `วันนี้มี ${due} การ์ดรอทบทวนนะ`, mood: 'wave' }
    : (p?.streak ?? 0) > 0 ? { text: `เรียนต่อเนื่อง ${p!.streak} วันแล้ว รักษาไว้นะ!`, mood: 'happy' }
    : { text: 'ยินดีต้อนรับ มาเริ่มเรียนกัน!', mood: 'wave' }
  const max7 = Math.max(1, ...(data?.last7.map((d) => d.count) ?? [1]))
  const recent = data ? [...data.achievements].reverse().slice(0, 4) : []

  return (
    <div className="stagger space-y-6">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-2xl bg-vermilion text-white shadow-lg">
        <InkMountains className="pointer-events-none absolute inset-x-0 bottom-0 h-44 w-full" />
        <Lantern className="absolute right-6 top-0 h-28 w-14 sm:right-16 sm:h-36 sm:w-[4.5rem]" />
        <Lantern className="absolute right-28 top-0 hidden h-20 w-10 sm:block" />
        <div className="absolute bottom-1 right-3 z-20 flex items-end sm:right-10">
          <div key={hint.text} className="mb-16 mr-1 hidden max-w-48 animate-pop rounded-2xl rounded-br-sm border-2 border-gold bg-white px-3 py-2 text-sm text-ink shadow-lg sm:block">{hint.text}</div>
          <Mascot mood={hint.mood} size={118} />
        </div>
        <div className="relative z-10 px-6 pb-28 pt-8 sm:px-10">
          <p className="font-hanzi text-lg tracking-widest text-gold-light">你好！{user?.email}</p>
          <h1 className="font-brush text-5xl sm:text-6xl">สวัสดี ยินดีต้อนรับ</h1>
          <div className="mt-3 flex flex-wrap gap-2 text-sm">
            <span className="rounded-full bg-white/20 px-3 py-1"><span className="inline-block animate-flicker">🔥</span> ต่อเนื่อง {p?.streak ?? 0} วัน</span>
            <span className="rounded-full bg-white/20 px-3 py-1">⭐ เลเวล {p?.level ?? 1}</span>
            <span className="rounded-full bg-white/20 px-3 py-1">{xpN} XP</span>
          </div>
        </div>
      </section>

      {/* Continue learning */}
      {lessons && (
        <Link to={nextLesson ? `/lessons/${nextLesson.id}` : '/lessons'}
          className="shimmer group relative flex items-center gap-4 overflow-hidden rounded-2xl border-4 border-gold bg-gradient-to-r from-gold-light/60 via-white to-gold-light/40 p-5 shadow-xl transition hover:-translate-y-0.5 hover:shadow-2xl sm:p-6">
          <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-vermilion font-hanzi text-3xl font-black text-white shadow-lg animate-glow sm:h-20 sm:w-20">▶</span>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold tracking-widest text-vermilion">{doneCount === 0 ? 'เริ่มบทเรียนแรกของคุณ' : nextLesson ? 'เรียนต่อ' : 'เรียนครบแล้ว!'}</p>
            <p className="truncate font-hanzi text-2xl font-black sm:text-3xl">{nextLesson ? nextLesson.title_zh : '复习一下'}</p>
            <p className="truncate text-ink/70">{nextLesson ? nextLesson.title_th : 'กลับไปทบทวนบทที่ผ่านมา'}</p>
            <p className="mt-1 text-xs text-ink/50">ผ่านแล้ว {doneCount}/{lessons.length} บท</p>
          </div>
          <span className="hidden rounded-xl bg-vermilion px-5 py-3 font-bold text-white shadow transition group-hover:bg-vermilion-dark sm:block">{doneCount === 0 ? 'เริ่มเรียนเลย →' : 'เรียนต่อ →'}</span>
        </Link>
      )}

      {/* Stat strip */}
      <div className="grid gap-5 md:grid-cols-3">
        <section className="card-frame flex items-center gap-4 p-5">
          <ProgressRing value={ready ? data?.today ?? 0 : 0} max={p?.dailyGoal ?? 20}>
            <span className="font-hanzi text-2xl font-black">{todayN}</span>
            <span className="text-xs text-ink/50">/ {p?.dailyGoal ?? 20}</span>
          </ProgressRing>
          <div>
            <p className="font-semibold">เป้าหมายวันนี้</p>
            <p className="text-sm text-ink/60">
              {data && p && data.today >= p.dailyGoal ? 'ครบเป้าหมายแล้ว เยี่ยมมาก! 🎉' : `ทบทวนอีก ${Math.max(0, (p?.dailyGoal ?? 20) - (data?.today ?? 0))} ใบ`}
            </p>
            <button onClick={() => { setGoal(String(p?.dailyGoal ?? 20)); setGoalOpen(true) }} className="mt-1 text-sm text-vermilion underline">ปรับเป้าหมาย</button>
          </div>
        </section>

        <section className="card-frame flex flex-col justify-center gap-2 p-5">
          <div className="flex items-baseline justify-between">
            <p className="font-semibold">เลเวล {p?.level ?? 1}</p>
            <p className="text-sm text-ink/60">{xpN} / {p?.nextLevelXp ?? 50} XP</p>
          </div>
          <XpBar xp={ready ? p?.xp ?? 0 : p?.levelStartXp ?? 0} from={p?.levelStartXp ?? 0} to={p?.nextLevelXp ?? 50} />
          <p className="text-xs text-ink/50">เรียนสะสม XP เพื่อเลื่อนเลเวล · streak ดีที่สุด {p?.bestStreak ?? 0} วัน</p>
        </section>

        <section className="card-frame flex items-center gap-4 p-5">
          <div className="flex h-20 w-20 shrink-0 flex-col items-center justify-center rounded-full border-4 border-gold bg-vermilion text-white">
            <span className="font-hanzi text-3xl font-black leading-none">{due === undefined ? '–' : dueN}</span>
            <span className="text-[10px] text-gold-light">การ์ด</span>
          </div>
          <div>
            <p className="font-semibold">ครบกำหนดทบทวน</p>
            <Link to="/decks" className="shimmer mt-1 inline-block rounded-lg bg-vermilion px-3 py-1.5 text-sm font-semibold text-white shadow hover:bg-vermilion-dark">ทบทวนการ์ด →</Link>
          </div>
        </section>
      </div>

      {/* Quick actions */}
      <div className="stagger grid grid-cols-2 gap-4 md:grid-cols-4">
        {ACTIONS.map((a) => (
          <Link key={a.to} to={a.to} className="card-frame group flex flex-col items-center gap-1 p-4 text-center transition hover:-translate-y-0.5 hover:shadow-lg">
            <span className="font-brush text-4xl text-vermilion transition-transform duration-300 group-hover:-translate-y-1 group-hover:scale-110">{a.zh}</span>
            <span className="text-sm font-semibold group-hover:text-vermilion">{a.label}</span>
          </Link>
        ))}
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* HSK progress */}
        <section className="card-frame space-y-3 p-5">
          <h2 className="font-hanzi text-lg font-bold">ความคืบหน้าคำศัพท์</h2>
          {data?.levels.map((l) => {
            const pct = l.total ? Math.round((l.learned / l.total) * 100) : 0
            return (
              <Link key={l.deckId} to={`/study/${l.deckId}`} className="block">
                <div className="flex justify-between text-sm"><span className="font-semibold">{l.level === 'LIFE' ? 'ใช้จริง' : l.level.replace('HSK', 'HSK ')}</span><span className="text-ink/60">{l.learned}/{l.total} คำ · {pct}%</span></div>
                <div className="mt-1 h-2.5 overflow-hidden rounded-full bg-paper-dark"><div className="h-full rounded-full bg-vermilion transition-all duration-1000" style={{ width: `${ready ? pct : 0}%` }} /></div>
              </Link>
            )
          })}
          {!data && <p className="text-sm text-ink/50">กำลังโหลด...</p>}
        </section>

        {/* Last 7 days */}
        <section className="card-frame p-5">
          <h2 className="font-hanzi text-lg font-bold">7 วันที่ผ่านมา</h2>
          <div className="mt-4 flex h-36 items-end justify-between gap-2">
            {data?.last7.map((d) => (
              <div key={d.date} className="flex flex-1 flex-col items-center gap-1">
                <span className="text-xs text-ink/50">{d.count || ''}</span>
                <div className="w-full rounded-t bg-gradient-to-t from-vermilion to-vermilion/60" style={{ height: `${ready ? Math.max(4, (d.count / max7) * 100) : 4}%`, opacity: d.count ? 1 : 0.2, transition: 'height 0.9s cubic-bezier(0.22,1,0.36,1)' }} />
                <span className="text-xs text-ink/60">{DAYS[new Date(d.date).getUTCDay()]}</span>
              </div>
            ))}
          </div>
        </section>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <section className="card-frame p-5 text-center">
          <p className="text-xs tracking-widest text-gold">คำศัพท์ประจำวัน 今日一词</p>
          {wotd ? (
            <>
              <p className="mt-2 font-hanzi text-5xl font-black">{wotd.hanzi}</p>
              <p className="mt-1 text-vermilion">{wotd.pinyin}</p>
              <p>{wotd.meaning_th}</p>
              <div className="mt-2 flex justify-center"><SpeakButton text={wotd.hanzi} size="lg" /></div>
            </>
          ) : <p className="mt-4 text-ink/50">กำลังโหลด...</p>}
        </section>

        <section className="space-y-4">
          <div className="card-frame p-5 text-center">
            <p className="text-xs tracking-widest text-gold">วลีประจำวัน</p>
            <p className="mt-2 font-hanzi text-2xl font-bold">{phrase.zh}</p>
            <p className="text-sm text-vermilion">{phrase.py}</p>
            <p className="text-sm text-ink/70">{phrase.th}</p>
            <div className="mt-2 flex justify-center"><SpeakButton text={phrase.zh} /></div>
          </div>
          <div className="card-frame p-5">
            <div className="flex items-center justify-between">
              <h2 className="font-hanzi font-bold">ตราล่าสุด</h2>
              <Link to="/achievements" className="text-sm text-vermilion underline">ดูทั้งหมด</Link>
            </div>
            <div className="mt-3 flex gap-3">
              {recent.length === 0 && <p className="text-sm text-ink/50">ยังไม่มีตรา — เริ่มทบทวนการ์ดใบแรกเลย!</p>}
              {recent.map((a) => {
                const c = data?.catalog.find((x) => x.key === a.key)
                return (
                  <div key={a.key} title={c?.title} className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-gold bg-vermilion font-brush text-2xl text-gold-light">{c?.icon}</div>
                )
              })}
            </div>
          </div>
        </section>
      </div>

      <Modal open={goalOpen} title="ปรับเป้าหมายรายวัน" onClose={() => setGoalOpen(false)}
        footer={<><Button variant="ghost" type="button" onClick={() => setGoalOpen(false)}>ยกเลิก</Button><Button form="goal-form" disabled={saveGoal.isPending}>บันทึก</Button></>}>
        <form id="goal-form" onSubmit={onGoal}>
          <Field label="จำนวนการ์ดที่จะทบทวนต่อวัน (5–200)">
            <Input type="number" min={5} max={200} required value={goal} onChange={(e) => setGoal(e.target.value)} />
          </Field>
        </form>
      </Modal>
    </div>
  )
}
