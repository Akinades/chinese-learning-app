import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { api, type LessonSummary } from '../../lib/api'
import Loading from '../../components/Loading'
import Mascot from '../../components/Mascot'
import Modal from '../../components/Modal'
import { Button } from '../../components/ui'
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
      mascot('ผ่านบทก่อนหน้าก่อนนะ แล้วบทนี้จะปลดล็อกเอง 🔓', 'think', 3000)
      return
    }
    setOpen(l)
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-hanzi text-3xl font-bold">เส้นทางเรียน <span className="text-gold">课程</span></h1>
        <p className="text-ink/60">เรียนทีละบท: คำศัพท์/ประโยค → บทสนทนา → เคล็ดลับ → แบบฝึกหัด ผ่านบทก่อนหน้าเพื่อปลดล็อกบทต่อไป</p>
      </div>

      <div className="flex flex-wrap gap-2">
        {TABS.map((t) => {
          const ls = byLevel.get(t.key) ?? []
          const done = ls.filter((l) => l.done).length
          if (data && ls.length === 0) return null
          return (
            <button key={t.key} onClick={() => setLevel(t.key)}
              className={`rounded-full border px-4 py-1.5 text-sm font-semibold transition ${active === t.key ? 'border-vermilion bg-vermilion text-white shadow' : 'border-gold bg-white text-ink/70 hover:bg-gold-light/30'}`}>
              {t.label} <span className="opacity-70">{done}/{ls.length}</span>
            </button>
          )
        })}
      </div>

      {isLoading && <Loading />}
      {error && <p className="text-vermilion">โหลดไม่สำเร็จ: {(error as Error).message}</p>}

      {data && list.length > 0 && (
        <div key={active} className="relative mx-auto animate-rise" style={{ width: 300, height }}>
          <svg width="300" height={height} className="absolute inset-0" aria-hidden>
            <path
              d={list.map((_, i) => {
                const x = X(i), y = 60 + i * GAP
                if (i === 0) return `M ${x} ${y}`
                const px = X(i - 1), py = 60 + (i - 1) * GAP
                return `C ${px} ${py + GAP / 2}, ${x} ${y - GAP / 2}, ${x} ${y}`
              }).join(' ')}
              fill="none" stroke="#e6d28a" strokeWidth="6" strokeLinecap="round" strokeDasharray="2 14"
            />
          </svg>
          {list.map((l, i) => {
            const x = X(i), y = 60 + i * GAP
            const isCur = l.id === currentId
            return (
              <div key={l.id} className="absolute -translate-x-1/2 -translate-y-1/2 text-center" style={{ left: x, top: y, width: 130 }}>
                <button
                  onClick={() => tap(l)} aria-label={`${l.title_th}${l.locked ? ' (ล็อก)' : ''}`}
                  className={`relative mx-auto flex h-[72px] w-[72px] items-center justify-center rounded-full border-4 font-hanzi text-2xl font-black shadow-lg transition active:scale-95 ${shake === l.id ? 'animate-shake' : ''} ${
                    l.done ? 'border-gold bg-gold text-ink hover:scale-105'
                    : l.locked ? 'border-ink/20 bg-paper-dark text-ink/40'
                    : 'border-gold bg-vermilion text-white hover:scale-105'}`}
                >
                  {isCur && <span className="absolute -inset-2 animate-glow rounded-full border-4 border-vermilion/40" />}
                  {l.done ? '✓' : l.locked ? '🔒' : l.kind === 'foundation' ? l.title_zh.slice(0, 1) : l.order}
                </button>
                <p className={`mt-1.5 text-xs font-semibold leading-tight ${l.locked ? 'text-ink/40' : 'text-ink'}`}>{l.title_th}</p>
                {isCur && <div className="absolute left-full top-0 ml-3 hidden w-24 sm:block"><Mascot mood="wave" size={80} /></div>}
              </div>
            )
          })}
        </div>
      )}

      {data && list.length === 0 && (
        <div className="card-frame flex flex-col items-center p-8 text-ink/60"><Mascot mood="sleep" size={110} />ยังไม่มีบทเรียนในระดับนี้</div>
      )}

      <Modal open={!!open} title={open ? `${open.title_zh} · ${open.title_th}` : ''} onClose={() => setOpen(null)}
        footer={<><Button variant="ghost" onClick={() => setOpen(null)}>ปิด</Button><Button shimmer onClick={() => open && nav(`/lessons/${open.id}`)}>{open?.done ? 'เรียนอีกครั้ง' : 'เริ่มเรียน →'}</Button></>}>
        {open && (
          <div className="space-y-3">
            <p className="text-ink/80">{open.summary_th}</p>
            <ul className="space-y-1.5 text-sm">
              {open.kind === 'foundation' ? (
                <><li>📖 เนื้อหาพื้นฐานพร้อมเสียงตัวอย่าง</li><li>✍️ แบบทดสอบท้ายบท</li></>
              ) : (
                <>
                  {open.vocabCount > 0 && <li>🈶 คำศัพท์ใหม่ {open.vocabCount} คำ</li>}
                  <li>💬 บทสนทนา {open.lineCount} ประโยค (ฟังเสียงได้ทุกประโยค)</li>
                  {open.grammarCount > 0 && <li>📐 ไวยากรณ์ {open.grammarCount} จุด พร้อมคำอธิบายภาษาไทย</li>}
                  <li>✍️ แบบฝึกหัดหลายรูปแบบ</li>
                </>
              )}
            </ul>
            {open.done && <p className="text-sm font-semibold text-emerald-700">✓ ผ่านบทนี้แล้ว</p>}
          </div>
        )}
      </Modal>
    </div>
  )
}
