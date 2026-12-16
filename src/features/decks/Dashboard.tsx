import { useEffect, useState, type FormEvent } from 'react'
import Py from '../../components/Py'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { BookOpen, ChevronRight, Flame, Gamepad2, Layers, Play, Star, Target, Trophy, Zap, type LucideIcon } from 'lucide-react'
import { displayName, api, type Dashboard as Data, type LessonSummary } from '../../lib/api'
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
import { getStep } from '../lessons/resume'
import { useCountUp } from '../../lib/useCountUp'
import { useHideDock } from '../../lib/useHideDock'

const PHRASES = [
  { zh: '学而时习之', py: 'xué ér shí xí zhī', th: 'เรียนแล้วหมั่นทบทวน' },
  { zh: '温故而知新', py: 'wēn gù ér zhī xīn', th: 'ทบทวนของเก่า เรียนรู้สิ่งใหม่' },
  { zh: '三人行，必有我师', py: 'sān rén xíng, bì yǒu wǒ shī', th: 'เดินสามคน ย่อมมีครูของเรา' },
  { zh: '不积跬步，无以至千里', py: 'bù jī kuǐ bù, wú yǐ zhì qiān lǐ', th: 'ไม่สะสมก้าวเล็ก ย่อมไปไม่ถึงพันลี้' },
]
const DAYS = ['อา', 'จ', 'อ', 'พ', 'พฤ', 'ศ', 'ส']

const ACTIONS: { to: string; label: string; icon: LucideIcon; tint: string }[] = [
  { to: '/decks', label: 'ทบทวน', icon: Layers, tint: 'bg-violet-100 text-violet-600' },
  { to: '/lessons', label: 'บทเรียน', icon: BookOpen, tint: 'bg-sky-100 text-sky-600' },
  { to: '/games', label: 'เกม', icon: Gamepad2, tint: 'bg-emerald-100 text-emerald-600' },
  { to: '/profile', label: 'โปรไฟล์', icon: Trophy, tint: 'bg-amber-100 text-amber-600' },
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

  const resumed = nextLesson ? getStep(nextLesson.id) > 0 : false
  const eyebrow = resumed ? 'ทำค้างไว้ — เรียนต่อ' : doneCount === 0 ? 'เริ่มบทเรียนแรกของคุณ' : nextLesson ? 'เรียนต่อ' : 'เรียนครบแล้ว'
  const cta = resumed ? 'ทำต่อ' : doneCount === 0 ? 'เริ่มเรียนเลย' : 'เรียนต่อ'
  const name = displayName(user)

  return (
    <div className="space-y-5">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#c4262f] via-vermilion to-[#6f1219] text-white shadow-xl shadow-vermilion/25">
        <div className="pointer-events-none absolute -left-16 -top-20 h-64 w-64 rounded-full bg-white/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 right-0 h-72 w-72 rounded-full bg-gold/25 blur-3xl" />
        <InkMountains className="pointer-events-none absolute inset-x-0 bottom-0 h-36 w-full opacity-50" />
        <Lantern className="absolute right-5 top-0 h-24 w-12 sm:right-16 sm:h-32 sm:w-16" />
        <div className="absolute bottom-12 right-2 z-20 flex items-end sm:bottom-8 sm:right-10">
          <div key={hint.text} className="mb-16 mr-1 hidden max-w-52 animate-pop rounded-2xl rounded-br-sm bg-white px-3.5 py-2.5 text-sm font-medium text-ink shadow-xl sm:block">{hint.text}</div>
          <Mascot mood={hint.mood} size={112} />
        </div>
        <div className="relative z-10 px-6 pb-24 pt-7 sm:px-9 sm:pb-20 sm:pt-9">
          <p className="text-sm font-medium text-gold-light">你好！</p>
          <h1 className="mt-0.5 max-w-[70%] truncate font-hanzi text-3xl font-bold tracking-tight sm:text-4xl">สวัสดี {name}</h1>
          <p className="mt-1 text-sm text-white/75">วันนี้เรียนอะไรดี?</p>
          <div className="mt-4 flex flex-wrap gap-2 text-sm font-semibold">
            <span className="flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5 ring-1 ring-white/20 backdrop-blur"><Flame size={16} className="animate-flicker text-orange-300" />{p?.streak ?? 0} วัน</span>
            <span className="flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5 ring-1 ring-white/20 backdrop-blur"><Star size={16} className="text-gold-light" />เลเวล {p?.level ?? 1}</span>
            <span className="flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5 ring-1 ring-white/20 backdrop-blur"><Zap size={16} className="text-gold-light" />{xpN} XP</span>
          </div>
        </div>
      </section>

      {/* Continue learning */}
      {lessons && (
        <Link to={nextLesson ? `/lessons/${nextLesson.id}` : '/lessons'}
          className="group relative -mt-12 flex items-center gap-4 overflow-hidden rounded-3xl bg-white p-4 shadow-xl shadow-ink/10 ring-1 ring-black/5 transition hover:-translate-y-0.5 hover:shadow-2xl sm:-mt-14 sm:gap-5 sm:p-5">
          <span className="absolute inset-y-0 left-0 w-1.5 bg-gradient-to-b from-gold to-vermilion" />
          <span className="animate-glow ml-1 flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-vermilion to-[#d6402f] text-white shadow-lg shadow-vermilion/30 sm:h-20 sm:w-20"><Play size={30} fill="currentColor" /></span>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold tracking-wider text-vermilion">{eyebrow}</p>
            {nextLesson && <Py text={nextLesson.title_zh} as="p" className="truncate text-sm font-medium text-vermilion" />}
            <p className="truncate font-hanzi text-xl font-bold sm:text-2xl">{nextLesson ? nextLesson.title_zh : '复习一下'}</p>
            <p className="truncate text-sm text-ink/60">{nextLesson ? nextLesson.title_th : 'กลับไปทบทวนบทที่ผ่านมา'}</p>
            <div className="mt-2 flex items-center gap-2">
              <div className="h-1.5 w-28 overflow-hidden rounded-full bg-paper-dark"><div className="h-full rounded-full bg-gradient-to-r from-gold to-vermilion" style={{ width: `${lessons.length ? (doneCount / lessons.length) * 100 : 0}%` }} /></div>
              <span className="text-xs text-ink/50">ผ่าน {doneCount}/{lessons.length} บท</span>
            </div>
          </div>
          <span className="hidden items-center gap-1.5 rounded-xl bg-vermilion px-5 py-3 font-bold text-white shadow transition group-hover:bg-vermilion-dark sm:flex">{cta}<ChevronRight size={18} /></span>
          <ChevronRight size={22} className="shrink-0 text-ink/30 sm:hidden" />
        </Link>
      )}

      {/* Quick actions */}
      <div className="stagger grid grid-cols-4 gap-3">
        {ACTIONS.map((a) => (
          <Link key={a.to} to={a.to} className="card-frame group flex flex-col items-center gap-2 px-2 py-4 text-center transition hover:-translate-y-0.5">
            <span className={`flex h-12 w-12 items-center justify-center rounded-2xl transition-transform duration-300 group-hover:scale-110 ${a.tint}`}><a.icon size={24} /></span>
            <span className="text-xs font-semibold sm:text-sm">{a.label}</span>
          </Link>
        ))}
      </div>

      {/* Stat strip */}
      <div className="stagger grid gap-4 md:grid-cols-3">
        <section className="card-frame flex items-center gap-4 p-5">
          <ProgressRing value={ready ? data?.today ?? 0 : 0} max={p?.dailyGoal ?? 20}>
            <span className="font-hanzi text-2xl font-bold">{todayN}</span>
            <span className="text-xs text-ink/50">/ {p?.dailyGoal ?? 20}</span>
          </ProgressRing>
          <div>
            <p className="flex items-center gap-1.5 font-semibold"><Target size={16} className="text-vermilion" />เป้าหมายวันนี้</p>
            <p className="text-sm text-ink/60">
              {goalDone ? 'ครบเป้าหมายแล้ว เยี่ยมมาก!' : `ทบทวนอีก ${Math.max(0, (p?.dailyGoal ?? 20) - (data?.today ?? 0))} ใบ`}
            </p>
            <button onClick={() => { setGoal(String(p?.dailyGoal ?? 20)); setGoalOpen(true) }} className="mt-1 text-sm font-semibold text-vermilion hover:underline">ปรับเป้าหมาย</button>
          </div>
        </section>

        <section className="card-frame flex flex-col justify-center gap-2 p-5">
          <div className="flex items-baseline justify-between">
            <p className="flex items-center gap-1.5 font-semibold"><Star size={16} className="text-gold" />เลเวล {p?.level ?? 1}</p>
            <p className="text-sm text-ink/60">{xpN} / {p?.nextLevelXp ?? 50} XP</p>
          </div>
          <XpBar xp={ready ? p?.xp ?? 0 : p?.levelStartXp ?? 0} from={p?.levelStartXp ?? 0} to={p?.nextLevelXp ?? 50} />
          <p className="text-xs text-ink/50">streak ดีที่สุด {p?.bestStreak ?? 0} วัน</p>
        </section>

        <section className="card-frame flex items-center gap-4 p-5">
          <div className="flex h-[4.5rem] w-[4.5rem] shrink-0 flex-col items-center justify-center rounded-2xl bg-gradient-to-br from-vermilion to-[#d6402f] text-white shadow-lg shadow-vermilion/25">
            <span className="font-hanzi text-3xl font-bold leading-none">{due === undefined ? '–' : dueN}</span>
            <span className="text-[10px] text-white/80">การ์ด</span>
          </div>
          <div>
            <p className="font-semibold">ครบกำหนดทบทวน</p>
            <Link to="/decks" className="mt-1 inline-flex items-center gap-1 text-sm font-semibold text-vermilion hover:underline">ทบทวนการ์ด<ChevronRight size={16} /></Link>
          </div>
        </section>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <section className="card-frame space-y-3 p-5">
          <h2 className="font-hanzi text-lg font-bold">ความคืบหน้าคำศัพท์</h2>
          {data?.levels.map((l) => {
            const pct = l.total ? Math.round((l.learned / l.total) * 100) : 0
            return (
              <Link key={l.deckId} to={`/study/${l.deckId}`} className="block rounded-xl p-1 transition hover:bg-paper">
                <div className="flex justify-between text-sm"><span className="font-semibold">{l.level === 'LIFE' ? 'ใช้จริง' : l.level.replace('HSK', 'HSK ')}</span><span className="text-ink/55">{l.learned}/{l.total} คำ · {pct}%</span></div>
                <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-paper-dark"><div className="h-full rounded-full bg-gradient-to-r from-gold to-vermilion transition-all duration-1000" style={{ width: `${ready ? pct : 0}%` }} /></div>
              </Link>
            )
          })}
          {!data && <p className="text-sm text-ink/50">กำลังโหลด...</p>}
        </section>

        <section className="card-frame p-5">
          <h2 className="font-hanzi text-lg font-bold">7 วันที่ผ่านมา</h2>
          <div className="mt-4 flex h-36 items-end justify-between gap-2">
            {data?.last7.map((d) => (
              <div key={d.date} className="flex flex-1 flex-col items-center gap-1">
                <span className="text-xs text-ink/50">{d.count || ''}</span>
                <div className="w-full rounded-t-lg bg-gradient-to-t from-vermilion to-[#e0584a]" style={{ height: `${ready ? Math.max(4, (d.count / max7) * 100) : 4}%`, opacity: d.count ? 1 : 0.15, transition: 'height 0.9s cubic-bezier(0.22,1,0.36,1)' }} />
                <span className="text-xs text-ink/60">{DAYS[new Date(d.date).getUTCDay()]}</span>
              </div>
            ))}
          </div>
        </section>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <section className="card-frame relative overflow-hidden p-5 text-center">
          <span aria-hidden className="pointer-events-none absolute -right-3 -top-6 select-none font-brush text-9xl text-gold/10">词</span>
          <p className="text-xs font-semibold tracking-widest text-gold">คำศัพท์ประจำวัน · 今日一词</p>
          {wotd ? (
            <>
              <p className="mt-2 font-hanzi text-5xl font-bold">{wotd.hanzi}</p>
              <Py value={wotd.pinyin} as="p" className="mt-1 font-medium text-vermilion" />
              <p className="text-ink/80">{wotd.meaning_th}</p>
              <div className="mt-2 flex justify-center"><SpeakButton text={wotd.hanzi} size="lg" /></div>
            </>
          ) : <p className="mt-4 text-sm text-ink/50">{wotdWords ? 'เรียนบทเรียนเพื่อปลดล็อกคำศัพท์ แล้วคำประจำวันจะมาแสดงที่นี่' : (wotdDeck ? 'กำลังโหลด...' : 'ยังไม่มีคำศัพท์')}</p>}
        </section>

        <section className="space-y-4">
          <div className="card-frame p-5 text-center">
            <p className="text-xs font-semibold tracking-widest text-gold">วลีประจำวัน</p>
            <p className="mt-2 font-hanzi text-2xl font-bold">{phrase.zh}</p>
            <Py value={phrase.py} as="p" className="text-sm text-vermilion" />
            <p className="text-sm text-ink/70">{phrase.th}</p>
            <div className="mt-2 flex justify-center"><SpeakButton text={phrase.zh} /></div>
          </div>
          <div className="card-frame p-5">
            <div className="flex items-center justify-between">
              <h2 className="font-hanzi font-bold">ตราล่าสุด</h2>
              <Link to="/profile" className="flex items-center text-sm font-semibold text-vermilion hover:underline">ดูทั้งหมด<ChevronRight size={16} /></Link>
            </div>
            <div className="mt-3 flex gap-3">
              {recent.length === 0 && <p className="text-sm text-ink/50">ยังไม่มีตรา — เริ่มบทเรียนแรกเลย!</p>}
              {recent.map((a) => {
                const c = data?.catalog.find((x) => x.key === a.key)
                return <div key={a.key} title={c?.title} className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-vermilion to-[#d6402f] font-brush text-2xl text-gold-light shadow ring-2 ring-gold">{c?.icon}</div>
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
