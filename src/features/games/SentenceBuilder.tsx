import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { api, type Lesson, type LessonLine, type LessonSummary, type Reward } from '../../lib/api'
import { shuffle } from '../../lib/util'
import { speak } from '../../lib/speech'
import { py } from '../../lib/pinyin'
import { useReward } from '../../components/useReward'
import { useMascot } from '../../components/MascotDock'
import { Button } from '../../components/ui'
import SpeakButton from '../../components/SpeakButton'
import Loading from '../../components/Loading'
import { GameFrame, LevelPicker, ResultModal, reportGame, LEVELS } from './shared'

const ROUNDS = 6
type Chip = { id: number; text: string }

export default function SentenceBuilder() {
  const [params, setParams] = useSearchParams()
  const lessonId = params.get('lesson')
  const level = LEVELS.includes(params.get('level') ?? '') ? params.get('level')! : 'HSK1'
  const reward = useReward()
  const mascot = useMascot()

  const { data: summaries } = useQuery({ queryKey: ['lessons'], queryFn: () => api<LessonSummary[]>('/api/lessons') })
  const pick = lessonId ?? summaries?.find((l) => l.level === level)?.id
  const { data: lesson, isLoading } = useQuery({ queryKey: ['lesson', pick], queryFn: () => api<Lesson>(`/api/lessons/${pick}`), enabled: !!pick })

  const [round, setRound] = useState(0)
  const [i, setI] = useState(0)
  const [answer, setAnswer] = useState<Chip[]>([])
  const [state, setState] = useState<'play' | 'right' | 'wrong'>('play')
  const [score, setScore] = useState(0)
  const [result, setResult] = useState<Reward | null>(null)

  const lines = useMemo<LessonLine[]>(
    () => (lesson ? shuffle(lesson.lines.filter((l) => l.tokens.length >= 2)).slice(0, ROUNDS) : []),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [lesson, round],
  )
  const line = lines[i]
  const bank = useMemo<Chip[]>(() => (line ? shuffle(line.tokens.map((text, id) => ({ id, text }))) : []), [line])

  useEffect(() => { setI(0); setScore(0); setAnswer([]); setState('play'); setResult(null) }, [round, pick])
  useEffect(() => { setAnswer([]); setState('play') }, [i])
  // Play the full sentence when a question appears (first listen), then the user can replay with the button
  useEffect(() => { if (line && !finished) speak(line.zh) }, [line]) // eslint-disable-line react-hooks/exhaustive-deps

  const finished = lines.length > 0 && i >= lines.length
  useEffect(() => {
    if (!finished) return
    reportGame('sentence', score, lines.length).then((r) => { setResult(r); reward(r) }).catch(() => {})
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [finished])

  const used = new Set(answer.map((c) => c.id))
  function check() {
    const ok = answer.map((c) => c.text).join('') === line.tokens.join('')
    setState(ok ? 'right' : 'wrong')
    if (ok) { setScore((s) => s + 1); speak(line.zh); mascot('เรียงถูกต้อง เยี่ยม!', 'happy', 1800) } else mascot('ยังไม่ใช่ ลองสลับลำดับดูนะ', 'think', 2200)
  }

  return (
    <GameFrame title="เรียงประโยค 排句子" hint="แตะคำเพื่อฟังเสียงและเรียงเป็นประโยคให้ถูกต้องตามความหมายภาษาไทย">
      {!lessonId && <LevelPicker level={level} onChange={(l) => setParams({ level: l }, { replace: true })} />}
      {lessonId && lesson && <p className="text-sm text-ink/60">บทเรียน: {lesson.title_zh} · {lesson.title_th}</p>}
      {(isLoading || !summaries) && <Loading />}
      {summaries && !pick && <p className="card-frame p-6 text-center">ยังไม่มีบทสนทนาในระดับนี้</p>}

      {line && !finished && (
        <>
          <div className="text-sm text-ink/60">ข้อ {i + 1} / {lines.length} · คะแนน {score}</div>
          <div className="card-frame p-6 text-center">
            <div className="flex items-center justify-center gap-3">
              <p className="text-xl font-semibold">{line.th}</p>
              <SpeakButton text={line.zh} size="lg" />
            </div>
            <p className="mt-1 text-xs text-ink/50">ฟังประโยคแล้วเรียงคำตามที่ได้ยิน · กด 🔊 เพื่อฟังซ้ำ</p>
            {state === 'right' && <p className="mt-2 text-sm text-vermilion">{line.pinyin}</p>}
          </div>

          <div className={`flex min-h-16 flex-wrap items-center gap-2 rounded-xl border-2 border-dashed p-3 ${state === 'right' ? 'animate-bounce-in border-emerald-700 bg-emerald-50' : state === 'wrong' ? 'animate-shake border-vermilion bg-vermilion/5' : 'border-gold'}`}>
            {answer.length === 0 && <span className="text-sm text-ink/40">แตะคำด้านล่างเพื่อวางที่นี่</span>}
            {answer.map((c) => (
              <button key={c.id} disabled={state === 'right'} onClick={() => { speak(c.text); setAnswer(answer.filter((x) => x.id !== c.id)); setState('play') }}
                className="flex animate-bounce-in flex-col items-center rounded-lg border border-vermilion bg-white px-3 py-1.5 shadow-sm">
                <span className="text-xs text-vermilion">{py(c.text)}</span>
                <span className="font-hanzi text-xl font-bold">{c.text}</span>
              </button>
            ))}
          </div>

          <div className="flex flex-wrap gap-2">
            {bank.map((c) => (
              <button key={c.id} disabled={used.has(c.id) || state === 'right'} onClick={() => { speak(c.text); setAnswer([...answer, c]); setState('play') }}
                className="flex flex-col items-center rounded-lg border border-gold bg-white px-3 py-1.5 shadow-sm transition hover:border-vermilion disabled:opacity-30">
                <span className="text-xs text-vermilion">{py(c.text)}</span>
                <span className="font-hanzi text-xl font-bold">{c.text}</span>
              </button>
            ))}
          </div>

          {state === 'wrong' && <p className="text-sm text-vermilion">ยังไม่ถูก ลองสลับลำดับดูอีกครั้ง</p>}
          <div className="flex justify-end gap-2">
            {state === 'wrong' && <Button variant="ghost" onClick={() => { setAnswer([]); setState('play') }}>ล้าง</Button>}
            {state === 'right' ? <Button onClick={() => setI((n) => n + 1)}>ข้อต่อไป →</Button>
              : <Button disabled={answer.length !== line.tokens.length} onClick={check}>ตรวจคำตอบ</Button>}
          </div>
        </>
      )}
      <ResultModal open={finished} good={score / Math.max(1, lines.length) >= 0.6} title="จบเกม!" reward={result} lines={[`ได้ ${score} / ${lines.length} ประโยค`]}
        onAgain={() => setRound((r) => r + 1)} onClose={() => setI(0)} />
    </GameFrame>
  )
}
