import { useEffect, useMemo, useRef, useState } from 'react'
import Py from '../../components/Py'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { api, type Lesson, type LessonSummary, type Reward } from '../../lib/api'
import { fetchAllWords, fetchDecks } from '../decks/api'
import { ArrowLeft, ArrowRight, Trophy } from 'lucide-react'
import { Button } from '../../components/ui'
import { useHideDock } from '../../lib/useHideDock'
import Loading from '../../components/Loading'
import Mascot from '../../components/Mascot'
import { useReward } from '../../components/useReward'
import { stopSpeaking } from '../../lib/speech'
import { clearStep, getStep, saveStep } from './resume'
import DialogueView from './DialogueView'
import ExerciseRunner from './ExerciseRunner'
import { buildExercises, foundationQuestions, type Question } from './exercises'
import { FoundationSectionView, GrammarStep, VocabStep } from './LessonSteps'

const PASS = 0.6
type Step = { key: string; label: string }

function stepsFor(l: Lesson): Step[] {
  if (l.kind === 'foundation')
    return [...l.sections.map((s, i) => ({ key: `sec${i}`, label: s.title_th.split(/[:：(（]/)[0].trim() })), { key: 'practice', label: 'แบบฝึกหัด' }, { key: 'summary', label: 'สรุป' }]
  return [
    ...(l.vocab.length ? [{ key: 'vocab', label: 'คำศัพท์' }] : []),
    { key: 'dialogue', label: 'บทสนทนา' },
    ...(l.grammar.length ? [{ key: 'grammar', label: 'ไวยากรณ์' }] : []),
    { key: 'practice', label: 'แบบฝึกหัด' },
    { key: 'summary', label: 'สรุป' },
  ]
}

export default function LessonPage() {
  const { lessonId = '' } = useParams()
  const { data: lesson, isLoading, error } = useQuery({ queryKey: ['lesson', lessonId], queryFn: () => api<Lesson>(`/api/lessons/${lessonId}`) })
  if (isLoading) return <Loading />
  if (error || !lesson) return <p className="text-vermilion">โหลดไม่สำเร็จ: {(error as Error | null)?.message}</p>
  return <Player key={lesson.id} lesson={lesson} />
}

function Player({ lesson }: { lesson: Lesson }) {
  useHideDock()
  useEffect(() => { document.body.setAttribute('data-hide-nav', ''); return () => document.body.removeAttribute('data-hide-nav') }, [])
  const nav = useNavigate()
  const qc = useQueryClient()
  const reward = useReward()
  const steps = useMemo(() => stepsFor(lesson), [lesson])
  const [si, setSi] = useState(() => {
    // resume where the learner left off (never into the summary screen — it needs a result)
    const saved = getStep(lesson.id)
    return Math.min(saved, steps.length - 2)
  })
  const resumed = useRef(si > 0).current
  const [maxSi, setMaxSi] = useState(si)
  const [attempt, setAttempt] = useState(0)
  const [result, setResult] = useState<{ score: number; total: number; reward?: Reward } | null>(null)
  const step = steps[si]

  const { data: decks } = useQuery({ queryKey: ['decks'], queryFn: fetchDecks, enabled: lesson.kind !== 'foundation' })
  const deck = decks?.find((d) => d.level === lesson.level)
  const { data: levelWords } = useQuery({ queryKey: ['words-all', deck?.id], queryFn: () => fetchAllWords(deck!.id), enabled: !!deck, staleTime: Infinity })
  const { data: list } = useQuery({ queryKey: ['lessons'], queryFn: () => api<LessonSummary[]>('/api/lessons') })
  const nextLesson = list?.filter((l) => l.level === lesson.level).find((l) => l.order === lesson.order + 1)

  const questions = useMemo<Question[]>(
    () => (lesson.kind === 'foundation' ? foundationQuestions(lesson.quiz) : levelWords ? buildExercises(lesson, levelWords) : []),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [lesson, levelWords, attempt],
  )

  useEffect(() => {
    stopSpeaking(); window.scrollTo({ top: 0, behavior: 'smooth' })
    setMaxSi((m) => Math.max(m, si))
    if (si < steps.length - 1) saveStep(lesson.id, Math.max(si, getStep(lesson.id)))
  }, [si]) // eslint-disable-line react-hooks/exhaustive-deps

  async function finish(score: number, total: number) {
    const passed = total > 0 && score / total >= PASS
    let r: Reward | undefined
    if (passed) {
      try {
        r = await api<Reward>('/api/me/activity', { method: 'POST', body: { type: 'lesson', lessonId: lesson.id, score, total } })
        reward(r)
        clearStep(lesson.id)
        qc.invalidateQueries({ queryKey: ['lessons'] })
      } catch { /* shown as not saved below */ }
    }
    setResult({ score, total, reward: r })
    setSi(steps.length - 1)
  }

  const last = si === steps.length - 1
  const isPractice = step.key === 'practice'

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <div className="flex items-center gap-3">
        <Link to="/lessons" aria-label="กลับเส้นทางเรียน" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-ink/60 shadow ring-1 ring-black/5 transition hover:text-vermilion"><ArrowLeft size={20} /></Link>
        <div className="min-w-0">
          <p className="text-xs font-semibold tracking-wider text-gold">{lesson.level === 'FOUND' ? 'พื้นฐาน' : lesson.level === 'LIFE' ? 'ใช้จริง' : lesson.level.replace('HSK', 'HSK ')} · บทที่ {lesson.order}</p>
          <Py text={lesson.title_zh} as="p" className="truncate text-xs font-medium text-vermilion" />
          <h1 className="truncate font-hanzi text-xl font-bold leading-tight sm:text-2xl">{lesson.title_zh} <span className="text-base font-medium text-ink/55">{lesson.title_th}</span></h1>
        </div>
      </div>

      {resumed && si > 0 && <p className="rounded-xl bg-gold-light/40 px-3 py-2 text-sm">ทำต่อจากที่ค้างไว้ <button className="ml-2 font-semibold text-vermilion underline" onClick={() => setSi(0)}>เริ่มบทใหม่ตั้งแต่ต้น</button></p>}

      {/* stepper */}
      <div>
        <div className="flex gap-1.5">
          {steps.map((s, i) => (
            <button key={s.key} disabled={i > maxSi || (i === steps.length - 1 && !result)} onClick={() => setSi(i)} aria-label={s.label}
              className={`h-2 flex-1 rounded-full transition ${i < si ? 'bg-gold' : i === si ? 'bg-vermilion' : 'bg-ink/10'} ${i <= maxSi ? 'cursor-pointer' : ''}`} />
          ))}
        </div>
        <p className="mt-2 flex items-center justify-between text-sm"><span className="font-semibold text-vermilion">{step.label}</span><span className="text-ink/50">ขั้น {si + 1} / {steps.length}</span></p>
      </div>

      <div key={step.key + attempt} className="animate-rise">
        {step.key === 'vocab' && <VocabStep vocab={lesson.vocab} onDone={() => setSi(si + 1)} />}
        {step.key === 'dialogue' && <DialogueView lesson={lesson} />}
        {step.key === 'grammar' && <GrammarStep points={lesson.grammar} />}
        {step.key.startsWith('sec') && <FoundationSectionView section={lesson.sections[Number(step.key.slice(3))]} />}
        {isPractice && (questions.length ? <ExerciseRunner key={attempt} questions={questions} onFinish={finish} /> : <Loading inline text="กำลังเตรียมแบบฝึกหัด..." />)}
        {step.key === 'summary' && (
          <div className="card-frame mx-auto max-w-md space-y-3 p-8 text-center">
            {result ? (
              <>
                <Mascot mood={result.score / result.total >= PASS ? 'cheer' : 'sad'} size={140} className="mx-auto" />
                <p className="font-hanzi text-4xl font-black">{result.score} / {result.total}</p>
                {result.score / result.total >= PASS ? (
                  <>
                    <p className="flex items-center justify-center gap-2 text-lg font-semibold text-emerald-700"><Trophy size={20} />ผ่านบทเรียนนี้แล้ว!</p>
                    {result.reward && <p className="font-hanzi text-2xl font-black text-vermilion">{result.reward.xpGained > 0 ? `+${result.reward.xpGained} XP` : 'ทบทวนซ้ำ (ไม่ได้ XP เพิ่ม)'}</p>}
                  </>
                ) : (
                  <p className="text-ink/70">ต้องได้อย่างน้อย {Math.round(PASS * 100)}% จึงจะผ่าน ลองทบทวนเนื้อหาแล้วทำอีกครั้งนะ</p>
                )}
                <div className="flex flex-wrap justify-center gap-3 pt-2">
                  {result.score / result.total < PASS && <Button onClick={() => { setResult(null); setAttempt((a) => a + 1); setSi(steps.findIndex((s) => s.key === 'practice')) }}>ทำแบบฝึกหัดอีกครั้ง</Button>}
                  {result.score / result.total >= PASS && nextLesson && <Button shimmer onClick={() => nav(`/lessons/${nextLesson.id}`)}>บทต่อไป<ArrowRight size={16} className="ml-1.5 inline" /></Button>}
                  <Button variant="ghost" onClick={() => nav('/lessons')}>กลับเส้นทางเรียน</Button>
                </div>
              </>
            ) : (
              <>
                <Mascot mood="think" size={120} className="mx-auto" />
                <p>ทำแบบฝึกหัดให้เสร็จเพื่อดูผลและปลดล็อกบทต่อไปนะ</p>
                <Button onClick={() => setSi(steps.findIndex((s) => s.key === 'practice'))}>ไปทำแบบฝึกหัด</Button>
              </>
            )}
          </div>
        )}
      </div>

      {/* footer navigation (vocab & practice & summary drive themselves) */}
      {!isPractice && !last && step.key !== 'vocab' && (
        <div className="sticky bottom-3 z-20 flex justify-between gap-3 rounded-2xl bg-white/90 p-2.5 shadow-xl ring-1 ring-black/5 backdrop-blur">
          <Button variant="ghost" disabled={si === 0} onClick={() => setSi(si - 1)}><ArrowLeft size={16} className="mr-1.5 inline" />ย้อนกลับ</Button>
          <Button shimmer onClick={() => setSi(si + 1)}>{steps[si + 1].key === 'practice' ? 'ไปทำแบบฝึกหัด' : 'ถัดไป'}<ArrowRight size={16} className="ml-1.5 inline" /></Button>
        </div>
      )}
    </div>
  )
}
