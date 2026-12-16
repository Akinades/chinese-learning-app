import { useEffect, useMemo, useState } from 'react'
import Py from '../../components/Py'
import { shuffle } from '../../lib/util'
import { speak } from '../../lib/speech'
import { py } from '../../lib/pinyin'
import SpeakButton from '../../components/SpeakButton'
import { Button } from '../../components/ui'
import { ArrowRight, Check, SkipForward, X } from 'lucide-react'
import Mascot from '../../components/Mascot'
import { useMascot } from '../../components/MascotDock'
import type { Question } from './exercises'

const HANZI = /[一-鿿]/
type Done = (correct: boolean, reveal?: string) => void

function ChoiceQ({ q, onDone }: { q: Extract<Question, { kind: 'choice' }>; onDone: Done }) {
  const [picked, setPicked] = useState<number | null>(null)
  useEffect(() => { if (q.speak) speak(q.speak) }, [q])

  function pick(i: number) {
    if (picked !== null) return
    setPicked(i)
    onDone(i === q.answer, q.options[q.answer])
  }
  return (
    <div className="space-y-4">
      <div className="card-frame flex flex-col items-center gap-2 p-6 text-center">
        <p className="text-ink/70">{q.prompt}</p>
        {q.big && q.big.includes('＿') && <Py value={q.big.split(' ').map((t) => (HANZI.test(t) ? py(t) : t)).join(' ')} as="p" className="max-w-full break-words text-base font-medium text-vermilion" />}
        {q.big && <p className="font-hanzi text-5xl font-bold">{q.big}</p>}
        {q.hint && <p className="text-sm text-vermilion">{picked !== null || !q.big?.includes('＿') ? q.hint : q.hint}</p>}
        {q.speak && <SpeakButton text={q.speak} size="lg" />}
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {q.options.map((o, i) => {
          const st = picked === null ? 'border-paper-dark bg-white hover:border-vermilion'
            : i === q.answer ? 'animate-bounce-in border-emerald-700 bg-emerald-50'
            : i === picked ? 'animate-shake border-vermilion bg-vermilion/10' : 'border-paper-dark bg-white opacity-50'
          return (
            <button key={i} onClick={() => pick(i)} className={`rounded-xl border-2 p-3 text-center shadow-sm transition ${q.optionClass ?? ''} ${st}`}>
              {HANZI.test(o) && <Py text={o} className="block font-sans text-sm font-medium text-vermilion" />}
              {o}
            </button>
          )
        })}
      </div>
    </div>
  )
}

/** letters only, lowercase, tone marks/numbers dropped, ü→v: lets learners type "ni hao", "ni3hao3" or "nǐ hǎo". */
export function normPinyin(s: string) {
  return s.normalize('NFD').replace(/[\u0300\u0301\u0304\u030c]/g, '').replace(/u\u0308/gi, 'v').replace(/ü/gi, 'v')
    .toLowerCase().replace(/[^a-z]/g, '')
}

function TypeQ({ q, onDone }: { q: Extract<Question, { kind: 'type' }>; onDone: Done }) {
  const [val, setVal] = useState('')
  const [state, setState] = useState<'play' | 'right' | 'wrong'>('play')
  useEffect(() => { if (q.speak) speak(q.speak) }, [q])
  function submit(skip = false) {
    if (state !== 'play') return
    const ok = !skip && normPinyin(val) === normPinyin(q.answer) && val.trim() !== ''
    setState(ok ? 'right' : 'wrong')
    onDone(ok, q.answer)
  }
  return (
    <form onSubmit={(e) => { e.preventDefault(); submit() }} className="space-y-4">
      <div className="card-frame flex flex-col items-center gap-2 p-6 text-center">
        <p className="text-ink/70">{q.prompt}</p>
        <p className="font-hanzi text-5xl font-bold">{q.big}</p>
        {q.hint && <p className="text-sm text-ink/60">{q.hint}</p>}
        {q.speak && <SpeakButton text={q.speak} size="lg" />}
      </div>
      <input
        autoFocus autoCapitalize="off" autoCorrect="off" spellCheck={false} disabled={state !== 'play'}
        value={val} onChange={(e) => setVal(e.target.value)} placeholder="พิมพ์พินอิน เช่น ni hao"
        className={`input text-center text-xl ${state === 'right' ? 'animate-bounce-in !border-emerald-600 bg-emerald-50' : state === 'wrong' ? 'animate-shake !border-vermilion bg-vermilion/5' : ''}`}
      />
      <p className="text-center text-xs text-ink/45">ไม่ต้องใส่วรรณยุกต์ก็ได้ (พิมพ์ ü แทนด้วย v)</p>
      {state === 'play' && (
        <div className="flex gap-2">
          <button type="button" onClick={() => submit(true)} className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 font-semibold text-ink/55 ring-1 ring-ink/15 transition hover:bg-ink/5"><SkipForward size={16} /> ไม่รู้</button>
          <Button type="submit" className="ml-auto" disabled={!val.trim()}>ตรวจคำตอบ</Button>
        </div>
      )}
    </form>
  )
}

type Chip = { id: number; text: string }
function OrderQ({ q, onDone }: { q: Extract<Question, { kind: 'order' }>; onDone: Done }) {
  const bank = useMemo<Chip[]>(() => shuffle(q.tokens.map((text, id) => ({ id, text }))), [q])
  const [ans, setAns] = useState<Chip[]>([])
  const [state, setState] = useState<'play' | 'right' | 'wrong'>('play')
  const used = new Set(ans.map((c) => c.id))
  useEffect(() => { speak(q.zh) }, [q])

  function check() {
    const ok = ans.map((c) => c.text).join('') === q.tokens.join('')
    setState(ok ? 'right' : 'wrong')
    onDone(ok, q.zh)
  }
  const locked = state !== 'play'
  return (
    <div className="space-y-4">
      <div className="card-frame flex items-center justify-center gap-3 p-6">
        <div className="text-center">
          <p className="text-ink/70">เรียงคำให้เป็นประโยค</p>
          <p className="text-xl font-semibold">{q.th}</p>
        </div>
        <SpeakButton text={q.zh} size="lg" />
      </div>
      <div className={`flex min-h-16 flex-wrap items-center gap-2 rounded-xl border-2 border-dashed p-3 ${state === 'right' ? 'animate-bounce-in border-emerald-700 bg-emerald-50' : state === 'wrong' ? 'animate-shake border-vermilion bg-vermilion/5' : 'border-gold'}`}>
        {ans.length === 0 && <span className="text-sm text-ink/40">แตะคำด้านล่าง</span>}
        {ans.map((c) => (
          <button key={c.id} disabled={locked} onClick={() => { speak(c.text); setAns(ans.filter((x) => x.id !== c.id)) }}
            className="flex flex-col items-center rounded-lg border border-vermilion bg-white px-3 py-1.5 shadow-sm">
            <Py text={c.text} className="text-xs text-vermilion" /><span className="font-hanzi text-xl font-bold">{c.text}</span>
          </button>
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        {bank.map((c) => (
          <button key={c.id} disabled={used.has(c.id) || locked} onClick={() => { speak(c.text); setAns([...ans, c]) }}
            className="flex flex-col items-center rounded-lg border border-gold bg-white px-3 py-1.5 shadow-sm transition hover:border-vermilion disabled:opacity-30">
            <Py text={c.text} className="text-xs text-vermilion" /><span className="font-hanzi text-xl font-bold">{c.text}</span>
          </button>
        ))}
      </div>
      {!locked && <div className="text-right"><Button disabled={ans.length !== q.tokens.length} onClick={check}>ตรวจคำตอบ</Button></div>}
    </div>
  )
}

function PairsQ({ q, onDone }: { q: Extract<Question, { kind: 'pairs' }>; onDone: Done }) {
  const left = useMemo(() => shuffle(q.pairs.map((p, i) => ({ ...p, i }))), [q])
  const right = useMemo(() => shuffle(q.pairs.map((p, i) => ({ th: p.th, i }))), [q])
  const [sel, setSel] = useState<number | null>(null)
  const [done, setDone] = useState<Set<number>>(new Set())
  const [bad, setBad] = useState<string | null>(null)
  const [mistakes, setMistakes] = useState(0)

  function tapRight(i: number) {
    if (sel === null || done.has(i)) return
    if (sel === i) {
      const next = new Set(done).add(i)
      setDone(next); setSel(null)
      if (next.size === q.pairs.length) onDone(mistakes === 0)
    } else {
      setMistakes((m) => m + 1); setBad(`r${i}`); setSel(null)
      setTimeout(() => setBad(null), 500)
    }
  }
  return (
    <div className="space-y-4">
      <div className="card-frame p-5 text-center"><p className="text-ink/70">จับคู่ตัวอักษรกับความหมาย</p></div>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-3">
          {left.map((p) => (
            <button key={p.i} disabled={done.has(p.i)} onClick={() => { setSel(p.i); speak(p.zh) }}
              className={`flex w-full flex-col items-center rounded-xl border-2 p-2 transition ${done.has(p.i) ? 'border-emerald-700 bg-emerald-50 opacity-60' : sel === p.i ? 'border-vermilion bg-vermilion/10 ring-2 ring-vermilion/30' : 'border-gold-light bg-white hover:border-vermilion'}`}>
              <Py value={p.pinyin} className="text-xs text-vermilion" /><span className="font-hanzi text-2xl font-bold">{p.zh}</span>
            </button>
          ))}
        </div>
        <div className="space-y-3">
          {right.map((p) => (
            <button key={p.i} disabled={done.has(p.i)} onClick={() => tapRight(p.i)}
              className={`flex min-h-[4.25rem] w-full items-center justify-center rounded-xl border-2 p-2 text-center text-sm transition ${done.has(p.i) ? 'border-emerald-700 bg-emerald-50 opacity-60' : bad === `r${p.i}` ? 'animate-shake border-vermilion bg-vermilion/10' : 'border-gold-light bg-white hover:border-vermilion'}`}>
              {p.th}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

/**
 * Runs a list of questions. Wrong answers are asked once more at the end;
 * the score counts first attempts only. Calls onFinish(score, total) when done.
 */
export default function ExerciseRunner({ questions, onFinish, onAnswer }: { questions: Question[]; onFinish: (score: number, total: number) => void; onAnswer?: (q: Question, ok: boolean, firstTry: boolean) => void }) {
  const mascot = useMascot()
  const [queue, setQueue] = useState(() => questions.map((q) => ({ q, retry: false })))
  const [idx, setIdx] = useState(0)
  const [score, setScore] = useState(0)
  const [fb, setFb] = useState<null | { ok: boolean; reveal?: string }>(null)
  const total = questions.length
  const item = queue[idx]

  const onDone: Done = (ok, reveal) => {
    setFb({ ok, reveal })
    onAnswer?.(item.q, ok, !item.retry)
    if (!item.retry) {
      if (ok) setScore((s) => s + 1)
      else setQueue((qs) => [...qs, { q: item.q, retry: true }])
    }
    mascot(ok ? 'ถูกต้อง!' : 'ไม่เป็นไร ลองใหม่อีกรอบนะ', ok ? 'happy' : 'sad', 1600)
  }

  function next() {
    setFb(null)
    if (idx + 1 >= queue.length) onFinish(score, total)
    else setIdx(idx + 1)
  }

  if (!item) return null
  return (
    <div className="space-y-4">
      <div className="h-3 overflow-hidden rounded-full bg-ink/10">
        <div className="h-full rounded-full bg-gradient-to-r from-gold to-vermilion transition-all duration-500" style={{ width: `${(idx / queue.length) * 100}%` }} />
      </div>
      <p className="text-sm text-ink/60">ข้อ {Math.min(idx + 1, queue.length)} / {queue.length} {item.retry && <span className="text-vermilion">· ทบทวนข้อที่ผิด</span>}</p>
      <div key={idx} className="animate-rise">
        {item.q.kind === 'choice' && <ChoiceQ q={item.q} onDone={onDone} />}
        {item.q.kind === 'type' && <TypeQ q={item.q} onDone={onDone} />}
        {item.q.kind === 'order' && <OrderQ q={item.q} onDone={onDone} />}
        {item.q.kind === 'pairs' && <PairsQ q={item.q} onDone={onDone} />}
      </div>
      {fb && (
        <div className={`animate-pop flex flex-wrap items-center gap-3 rounded-2xl px-4 py-3 shadow-lg ${fb.ok ? 'bg-emerald-50 ring-2 ring-emerald-400' : 'bg-rose-50 ring-2 ring-rose-400'}`}>
          <Mascot mood={fb.ok ? 'happy' : 'sad'} size={52} />
          <p className={`flex items-center gap-1.5 font-semibold ${fb.ok ? 'text-emerald-700' : 'text-rose-700'}`}>{fb.ok ? <><Check size={18} />ถูกต้อง!</> : <><X size={18} />ยังไม่ถูก</>}{!fb.ok && fb.reveal && <span className="ml-2 font-normal text-ink">เฉลย: <b className="font-hanzi">{fb.reveal}</b></span>}</p>
          <Button className="ml-auto" onClick={next}>{idx + 1 >= queue.length ? 'ดูผล' : 'ต่อไป'}<ArrowRight size={16} className="ml-1.5 inline" /></Button>
        </div>
      )}
    </div>
  )
}
