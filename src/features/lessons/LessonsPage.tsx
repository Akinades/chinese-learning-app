import { useMemo, useState } from 'react'
import Py from '../../components/Py'
import { useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { BookOpen, Check, Languages, ListChecks, Lock, MessagesSquare, Play, Sparkles } from 'lucide-react'
import PageHeader from '../../components/PageHeader'
import { api, type LessonSummary } from '../../lib/api'
import Loading from '../../components/Loading'
import Mascot from '../../components/Mascot'
import Modal from '../../components/Modal'
import { Button } from '../../components/ui'
import { getStep } from './resume'
import { useMascot } from '../../components/MascotDock'

const TABS = [
  { key: 'LIFE', label: 'ใช้จริง', sub: '生活' },
  { key: 'FOUND', label: 'พื้นฐาน', sub: '基础' },
  { key: 'HSK1', label: 'HSK 1', sub: '一' },
  { key: 'HSK2', label: 'HSK 2', sub: '二' },
  { key: 'HSK3', label: 'HSK 3', sub: '三' },
  { key: 'HSK4', label: 'HSK 4', sub: '四' },
  { key: 'HSK5', label: 'HSK 5', sub: '五' },
]

const GAP = 124
const X = (i: number) => 150 + 78 * Math.sin(i * 1.15)

function Row({ icon: Icon, children }: { icon: typeof BookOpen; children: React.ReactNode }) {
  return <li className="flex items-center gap-3"><span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-vermilion/10 text-vermilion"><Icon size={16} /></span>{children}</li>
}

export default function LessonsPage() {
  const nav = useNavigate()
  const mascot = useMascot()
  const { data, isLoading, error } = useQuery({ queryKey: ['lessons'], queryFn: () => api<LessonSummary[]>('/api/lessons') })
  const [level, setLevel] = useState<string | null>(null)
  const [open, setOpen] = useState<LessonSummary | null>(null)
  const [shake, setShake] = useState<string | null>(null)

  const byLevel = useMemo(() => {
    const m = new Map<string, LessonSummary[]>()
    for (const l of data ?? []) m.set(l.level, [...(m.get(l.level) ?? []), l])
    return m
  }, [data])

  // default tab = first level that still has something to do
  const active = level ?? TABS.find((t) => byLevel.get(t.key)?.some((l) => !l.done))?.key ?? 'LIFE'
  const list = byLevel.get(active) ?? []
  const currentId = list.find((l) => !l.done && !l.locked)?.id
  const height = Math.max(1, list.length) * GAP + 40

  function tap(l: LessonSummary) {
    if (l.locked) {
      setShake(l.id); setTimeout(() => setShake(null), 450)
      mascot('ผ่านบทก่อนหน้าก่อนนะ แล้วบทนี้จะปลดล็อกเอง', 'think', 3000)
      return
    }
    setOpen(l)
  }

  return (
    <div className="space-y-6">
      <PageHeader icon={BookOpen} title="เส้นทางเรียน" zh="课程" subtitle="เรียนทีละบท ผ่านบทก่อนหน้าเพื่อปลดล็อกบทถัดไป" />

      <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
        {TABS.map((t) => {
          const ls = byLevel.get(t.key) ?? []
          const done = ls.filter((l) => l.done).length
          if (data && ls.length === 0) return null
          return (
            <button key={t.key} onClick={() => setLevel(t.key)}
              className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition ${active === t.key ? 'bg-gradient-to-r from-vermilion to-[#d6402f] text-white shadow-md shadow-vermilion/25' : 'bg-white text-ink/65 ring-1 ring-black/5 hover:text-vermilion'}`}>
              {t.label} <span className={`ml-1 rounded-full px-1.5 py-0.5 text-[11px] ${active === t.key ? 'bg-white/25' : 'bg-paper-dark'}`}>{done}/{ls.length}</span>
            </button>
          )
        })}
      </div>

      {isLoading && <Loading inline />}
      {error && <p className="text-vermilion">โหลดไม่สำเร็จ: {(error as Error).message}</p>}

      {data && list.length > 0 && (
        <div className="card-frame overflow-hidden !px-0 py-2"><div key={active} className="relative mx-auto animate-rise" style={{ width: 300, height }}>
          <svg width="300" height={height} className="absolute inset-0" aria-hidden>
            <path
              d={list.map((_, i) => {
                const x = X(i), y = 60 + i * GAP
                if (i === 0) return `M ${x} ${y}`
                const px = X(i - 1), py = 60 + (i - 1) * GAP
                return `C ${px} ${py + GAP / 2}, ${x} ${y - GAP / 2}, ${x} ${y}`
              }).join(' ')}
              fill="none" stroke="#e6d28a" strokeWidth="5" strokeLinecap="round" strokeDasharray="1 13"
            />
          </svg>
          {list.map((l, i) => {
            const x = X(i), y = 60 + i * GAP
            const isCur = l.id === currentId
            return (
              <div key={l.id} className="absolute -translate-x-1/2 -translate-y-1/2 text-center" style={{ left: x, top: y, width: 130 }}>
                <button
                  onClick={() => tap(l)} aria-label={`${l.title_th}${l.locked ? ' (ล็อก)' : ''}`}
                  className={`relative mx-auto flex h-[72px] w-[72px] items-center justify-center rounded-full font-hanzi text-2xl font-bold ring-4 transition active:scale-95 ${shake === l.id ? 'animate-shake' : ''} ${
                    l.done ? 'bg-gradient-to-br from-gold to-[#e8c04a] text-white shadow-lg shadow-gold/40 ring-gold-light/60 hover:scale-105'
                    : l.locked ? 'bg-paper-dark text-ink/30 ring-white'
                    : 'bg-gradient-to-br from-vermilion to-[#d6402f] text-white shadow-lg shadow-vermilion/40 ring-white hover:scale-105'}`}
                >
                  {isCur && <span className="absolute -inset-2.5 animate-glow rounded-full border-4 border-vermilion/30" />}
                  {l.done ? <Check size={32} strokeWidth={3} /> : l.locked ? <Lock size={26} /> : l.kind === 'foundation' ? l.title_zh.slice(0, 1) : l.order}
                </button>
                <p className={`mx-auto mt-2 w-fit max-w-full rounded-full px-2.5 py-1 text-[11px] font-semibold leading-tight ${l.locked ? 'bg-paper text-ink/35' : 'bg-white text-ink shadow-sm ring-1 ring-black/5'}`}>{l.title_th}</p>
                {!l.done && !l.locked && getStep(l.id) > 0 && <span className="mt-1 inline-block rounded-full bg-gold px-2 py-0.5 text-[10px] font-bold text-ink">ทำค้างไว้</span>}
                {isCur && <div className="absolute left-full top-0 ml-3 hidden w-24 sm:block"><Mascot mood="wave" size={80} /></div>}
              </div>
            )
          })}
        </div></div>
      )}

      {data && list.length === 0 && (
        <div className="card-frame flex flex-col items-center p-8 text-ink/60"><Mascot mood="sleep" size={110} />ยังไม่มีบทเรียนในระดับนี้</div>
      )}

      <Modal open={!!open} title={open ? `${open.title_zh} · ${open.title_th}` : ''} onClose={() => setOpen(null)}
        footer={<><Button variant="ghost" onClick={() => setOpen(null)}>ปิด</Button><Button shimmer onClick={() => open && nav(`/lessons/${open.id}`)}><Play size={14} fill="currentColor" className="mr-1.5 inline" />{open?.done ? 'เรียนอีกครั้ง' : open && getStep(open.id) > 0 ? 'ทำต่อ' : 'เริ่มเรียน'}</Button></>}>
        {open && (
          <div className="space-y-3">
            <Py text={open.title_zh} as="p" className="text-sm font-medium text-vermilion" />
            <p className="text-ink/80">{open.summary_th}</p>
            <ul className="space-y-2 text-sm">
              {open.kind === 'foundation' ? (
                <><Row icon={BookOpen}>เนื้อหาพื้นฐานพร้อมเสียงตัวอย่าง</Row><Row icon={ListChecks}>แบบทดสอบท้ายบท</Row></>
              ) : (
                <>
                  {open.vocabCount > 0 && <Row icon={Languages}>คำศัพท์/ประโยคใหม่ {open.vocabCount} รายการ</Row>}
                  <Row icon={MessagesSquare}>บทสนทนา {open.lineCount} ประโยค (ฟังเสียงได้ทุกประโยค)</Row>
                  {open.grammarCount > 0 && <Row icon={Sparkles}>เคล็ดลับ/ไวยากรณ์ {open.grammarCount} จุด พร้อมคำอธิบายไทย</Row>}
                  <Row icon={ListChecks}>แบบฝึกหัดหลายรูปแบบ</Row>
                </>
              )}
            </ul>
            {open.done && <p className="flex items-center gap-1.5 text-sm font-semibold text-emerald-700"><Check size={16} />ผ่านบทนี้แล้ว</p>}
          </div>
        )}
      </Modal>
    </div>
  )
}
