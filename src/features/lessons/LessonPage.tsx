import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { api, type Lesson, type LessonSummary, type Reward } from '../../lib/api'
import { fetchDecks, fetchWords } from '../decks/api'
import { Button } from '../../components/ui'
import Loading from '../../components/Loading'
import Mascot from '../../components/Mascot'
import { useReward } from '../../components/useReward'
import { stopSpeaking } from '../../lib/speech'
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
  const nav = useNavigate()
  const qc = useQueryClient()
  const reward = useReward()
  const steps = useMemo(() => stepsFor(lesson), [lesson])
  const [si, setSi] = useState(0)
  const [attempt, setAttempt] = useState(0)
  const [result, setResult] = useState<{ score: number; total: number; reward?: Reward } | null>(null)
  const step = steps[si]

  const { data: decks } = useQuery({ queryKey: ['decks'], queryFn: fetchDecks, enabled: lesson.kind !== 'foundation' })
  const deck = decks?.find((d) => d.level === lesson.level)
  const { data: levelWords } = useQuery({ queryKey: ['words', deck?.id], queryFn: () => fetchWords(deck!.id), enabled: !!deck, staleTime: Infinity })
  const { data: list } = useQuery({ queryKey: ['lessons'], queryFn: () => api<LessonSummary[]>('/api/lessons') })
  const nextLesson = list?.filter((l) => l.level === lesson.level).find((l) => l.order === lesson.order + 1)

  const questions = useMemo<Question[]>(
    () => (lesson.kind === 'foundation' ? foundationQuestions(lesson.quiz) : levelWords ? buildExercises(lesson, levelWords) : []),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [lesson, levelWords, attempt],
  )

  useEffect(() => { stopSpeaking(); window.scrollTo({ top: 0, behavior: 'smooth' }) }, [si])

  async function finish(score: number, total: number) {
    const passed = total > 0 && score / total >= PASS
    let r: Reward | undefined
    if (passed) {
      try {
        r = await api<Reward>('/api/me/activity', { method: 'POST', body: { type: 'lesson', lessonId: lesson.id, score, total } })
        reward(r)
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
      <Link to="/lessons" className="text-sm text-vermilion underline">← เส้นทางเรียน</Link>
      <div>
        <p className="text-xs tracking-widest text-gold">{lesson.level === 'FOUND' ? 'พื้นฐาน' : lesson.level === 'LIFE' ? 'ใช้จริง' : lesson.level.replace('HSK', 'HSK ')} · บทที่ {lesson.order}</p>
        <h1 className="font-hanzi text-3xl font-bold">{lesson.title_zh}</h1>
        <p className="text-ink/70">{lesson.title_th}</p>
      </div>

      {/* stepper */}
      <ol className="flex items-center gap-1 overflow-x-auto pb-1">
        {steps.map((s, i) => (
          <li key={s.key} className="flex shrink-0 items-center gap-1">
            <button disabled={i > si} onClick={() => setSi(i)}
              className={`flex items-center gap-1.5 rounded-full border px-3 py-1 text-sm transition ${i === si ? 'border-vermilion bg-vermilion text-white shadow' : i < si ? 'border-gold bg-gold-light/50 text-ink' : 'border-paper-dark bg-white text-ink/40'}`}>
              <span className="font-bold">{i < si ? '✓' : i + 1}</span><span className="max-w-28 truncate">{s.label}</span>
            </button>
            {i < steps.length - 1 && <span className="h-px w-3 bg-gold-light" />}
          </li>
        ))}
      </ol>

      <div key={step.key + attempt} className="animate-rise">
        {step.key === 'vocab' && <VocabStep vocab={lesson.vocab} onDone={() => setSi(si + 1)} />}
        {step.key === 'dialogue' && <DialogueView lesson={lesson} />}
        {step.key === 'grammar' && <GrammarStep points={lesson.grammar} />}
        {step.key.startsWith('sec') && <FoundationSectionView section={lesson.sections[Number(step.key.slice(3))]} />}
        {isPractice && (questions.length ? <ExerciseRunner key={attempt} questions={questions} onFinish={finish} /> : <Loading text="กำลังเตรียมแบบฝึกหัด..." />)}
        {step.key === 'summary' && (
          <div className="card-frame mx-auto max-w-md space-y-3 p-8 text-center">
            {result ? (
              <>
                <Mascot mood={result.score / result.total >= PASS ? 'cheer' : 'sad'} size={140} className="mx-auto" />
                <p className="font-hanzi text-4xl font-black">{result.score} / {result.total}</p>
                {result.score / result.total >= PASS ? (
                  <>
                    <p className="text-lg font-semibold text-emerald-700">ผ่านบทเรียนนี้แล้ว! 🎉</p>
                    {result.reward && <p className="font-hanzi text-2xl font-black text-vermilion">{result.reward.xpGained > 0 ? `+${result.reward.xpGained} XP` : 'ทบทวนซ้ำ (ไม่ได้ XP เพิ่ม)'}</p>}
                  </>
                ) : (
                  <p className="text-ink/70">ต้องได้อย่างน้อย {Math.round(PASS * 100)}% จึงจะผ่าน ลองทบทวนเนื้อหาแล้วทำอีกครั้งนะ</p>
                )}
                <div className="flex flex-wrap justify-center gap-3 pt-2">
                  {result.score / result.total < PASS && <Button onClick={() => { setResult(null); setAttempt((a) => a + 1); setSi(steps.findIndex((s) => s.key === 'practice')) }}>ทำแบบฝึกหัดอีกครั้ง</Button>}
                  {result.score / result.total >= PASS && nextLesson && <Button shimmer onClick={() => nav(`/lessons/${nextLesson.id}`)}>บทต่อไป →</Button>}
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
        <div className="flex justify-between pb-6">
          <Button variant="ghost" disabled={si === 0} onClick={() => setSi(si - 1)}>← ย้อนกลับ</Button>
          <Button shimmer onClick={() => setSi(si + 1)}>{steps[si + 1].key === 'practice' ? 'ไปทำแบบฝึกหัด →' : 'ถัดไป →'}</Button>
        </div>
      )}
    </div>
  )
}
