import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import type { Word } from '../../lib/api'
import { fetchWords } from '../decks/api'
import { Button } from '../../components/ui'
import SpeakButton from '../../components/SpeakButton'
import { api, type Reward } from '../../lib/api'
import { useReward } from '../../components/useReward'
import Mascot from '../../components/Mascot'
import { useMascot } from '../../components/MascotDock'
import { shuffle } from '../../lib/util'
import Loading from '../../components/Loading'

const QUESTIONS = 10

type Question = { word: Word; options: Word[] }

export default function QuizPage() {
  const { deckId = '' } = useParams()
  const { data: words, isLoading } = useQuery({
    queryKey: ['words', deckId],
    queryFn: () => fetchWords(deckId),
    staleTime: Infinity,
  })
  const [round, setRound] = useState(0)
  const [index, setIndex] = useState(0)
  const [picked, setPicked] = useState<string | null>(null)
  const [score, setScore] = useState(0)
  const reward = useReward()
  const mascot = useMascot()
  const [reported, setReported] = useState(-1)

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const questions = useMemo<Question[]>(() => {
    if (!words || words.length < 4) return []
    return shuffle(words).slice(0, QUESTIONS).map((word) => ({
      word,
      options: shuffle([word, ...shuffle(words.filter((w) => w.id !== word.id)).slice(0, 3)]),
    }))
  }, [words, round])

  const finished = questions.length > 0 && index >= questions.length
  useEffect(() => {
    if (!finished || reported === round) return
    setReported(round)
    api<Reward>('/api/me/activity', { method: 'POST', body: { type: 'quiz', score, total: questions.length } }).then(reward).catch(() => {})
  }, [finished, reported, round, score, questions.length, reward])

  if (isLoading) return <Loading />
  if (questions.length === 0) return <p className="text-center">ชุดคำศัพท์นี้มีคำน้อยเกินไปสำหรับทำแบบทดสอบ (ต้องมีอย่างน้อย 4 คำ)</p>

  if (index >= questions.length) {
    return (
      <div className="card-frame mx-auto max-w-md space-y-3 p-10 text-center">
        <Mascot mood={score / questions.length >= 0.7 ? 'cheer' : 'happy'} size={140} className="mx-auto" />
        <p className="font-hanzi text-3xl font-bold">{score} / {questions.length}</p>
        <p className="text-ink/60">{score / questions.length >= 0.7 ? 'ยอดเยี่ยม!' : 'สู้ต่อไป ลองทบทวนอีกครั้ง'}</p>
        <div className="flex items-center justify-center gap-4 pt-2">
          <Button onClick={() => { setRound((r) => r + 1); setIndex(0); setScore(0); setPicked(null) }}>ทำอีกครั้ง</Button>
          <Link to="/decks" className="text-vermilion underline">กลับ</Link>
        </div>
      </div>
    )
  }

  const q = questions[index]
  const answered = picked !== null

  function choose(id: string) {
    if (answered) return
    setPicked(id)
    if (id === q.word.id) { setScore((s) => s + 1); mascot('ถูกต้อง!', 'happy', 1500) }
    else mascot('ไม่เป็นไร จำไว้นะ', 'sad', 2200)
  }

  return (
    <div className="mx-auto max-w-xl space-y-5">
      <div>
        <div className="mb-1 flex justify-between text-sm text-ink/60"><span>ข้อ {index + 1} / {questions.length}</span><span>คะแนน {score}</span></div>
        <div className="h-2 overflow-hidden rounded-full bg-paper-dark">
          <div className="h-full bg-vermilion transition-all" style={{ width: `${(index / questions.length) * 100}%` }} />
        </div>
      </div>
      <div className="card-frame p-8 text-center">
        <p className="font-hanzi text-8xl font-black">{q.word.hanzi}</p>
        <SpeakButton text={q.word.hanzi} className="mt-2" />
        <p className="mt-2 text-ink/60">เลือกความหมายที่ถูกต้อง</p>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {q.options.map((o) => {
          const correct = o.id === q.word.id
          const state = !answered
            ? 'border-paper-dark bg-white hover:border-vermilion hover:bg-vermilion/5'
            : correct ? 'animate-bounce-in border-emerald-700 bg-emerald-50'
            : o.id === picked ? 'animate-shake border-vermilion bg-vermilion/10' : 'border-paper-dark bg-white opacity-50'
          return (
            <button key={o.id} onClick={() => choose(o.id)} className={`rounded-lg border-2 p-3 text-left shadow-sm transition ${state}`}>
              {o.meaning_th}
            </button>
          )
        })}
      </div>
      {answered && (
        <div className="flex items-center gap-3">
          <p className="text-lg text-vermilion">{q.word.pinyin}</p>
          <Button className="ml-auto" onClick={() => { setIndex((i) => i + 1); setPicked(null) }}>ข้อต่อไป →</Button>
        </div>
      )}
    </div>
  )
}
