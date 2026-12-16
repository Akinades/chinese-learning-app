import { useEffect, useMemo, useState } from 'react'
import Py from '../../components/Py'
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
import { Check, ChevronRight, Trophy, X } from 'lucide-react'
import { Pill, TopBar, tileState } from '../games/shared'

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
      <div className="card-frame mx-auto max-w-md space-y-3 p-8 text-center sm:p-10">
        <Mascot mood={score / questions.length >= 0.7 ? 'cheer' : 'happy'} size={140} className="mx-auto" />
        <p className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-br from-gold-light to-gold/60 px-6 py-2 font-hanzi text-4xl font-black text-vermilion-dark shadow-sm"><Trophy size={30} />{score} / {questions.length}</p>
        <p className="text-lg text-ink/70">{score / questions.length >= 0.7 ? 'ยอดเยี่ยม!' : 'สู้ต่อไป ลองทบทวนอีกครั้ง'}</p>
        <div className="flex items-center justify-center gap-4 pt-2">
          <Button onClick={() => { setRound((r) => r + 1); setIndex(0); setScore(0); setPicked(null) }}>ทำอีกครั้ง</Button>
          <Link to="/decks" className="rounded-full px-3 py-1.5 font-semibold text-vermilion hover:bg-vermilion/10">กลับ</Link>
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
      <TopBar back="/decks" backLabel="ชุดคำศัพท์" value={index} max={questions.length} label={`ข้อ ${index + 1} / ${questions.length}`} pills={<Pill icon={Check} tone="gold">คะแนน {score}</Pill>} />
      <div className="card-frame p-8 text-center">
        <Py value={q.word.pinyin} as="p" className="mb-1 text-2xl font-medium text-vermilion" />
        <p className="font-hanzi text-7xl font-bold sm:text-8xl">{q.word.hanzi}</p>
        <SpeakButton text={q.word.hanzi} className="mt-2" />
        <p className="mt-3 text-ink/60">เลือกความหมายที่ถูกต้อง</p>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {q.options.map((o) => {
          const correct = o.id === q.word.id
          const state = tileState(answered, correct, o.id === picked)
          return (
            <button key={o.id} onClick={() => choose(o.id)} className={`flex min-h-16 items-center justify-between gap-3 rounded-2xl p-4 text-left text-base font-medium shadow-sm transition ${state}`}>
              <span>{o.meaning_th}</span>
              {answered && (correct || o.id === picked) && <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-white ${correct ? 'bg-emerald-500' : 'bg-rose-500'}`}>{correct ? <Check size={16} strokeWidth={3} /> : <X size={16} strokeWidth={3} />}</span>}
            </button>
          )
        })}
      </div>
      {answered && (
        <div className="flex items-center gap-3">
          <span />
          <Button className="ml-auto inline-flex items-center gap-1" onClick={() => { setIndex((i) => i + 1); setPicked(null) }}>ข้อต่อไป <ChevronRight size={18} /></Button>
        </div>
      )}
    </div>
  )
}
