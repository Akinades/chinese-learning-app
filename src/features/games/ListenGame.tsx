import { useEffect, useMemo, useState } from 'react'
import Py from '../../components/Py'
import type { Reward } from '../../lib/api'
import { shuffle } from '../../lib/util'
import { speak } from '../../lib/speech'
import { usePinyin } from '../../lib/pinyinPref'
import { py } from '../../lib/pinyin'
import SpeakButton from '../../components/SpeakButton'
import { useReward } from '../../components/useReward'
import { useMascot } from '../../components/MascotDock'
import { Button } from '../../components/ui'
import Loading from '../../components/Loading'
import { Check, ChevronRight, X } from 'lucide-react'
import { GameFrame, LevelPicker, Pill, ProgressBar, tileState, ResultModal, reportGame, useLevelWords } from './shared'

const ROUNDS = 10

export default function ListenGame() {
  const { show } = usePinyin()
  const { level, setLevel, words, isLoading } = useLevelWords()
  const reward = useReward()
  const mascot = useMascot()
  const [round, setRound] = useState(0)
  const [i, setI] = useState(0)
  const [picked, setPicked] = useState<string | null>(null)
  const [score, setScore] = useState(0)
  const [result, setResult] = useState<Reward | null>(null)

  const questions = useMemo(() => {
    if (!words || words.length < 4) return []
    return shuffle(words).slice(0, ROUNDS).map((w) => ({
      word: w,
      options: shuffle([w, ...shuffle(words.filter((x) => x.id !== w.id)).slice(0, 3)]),
    }))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [words, round])

  useEffect(() => { setI(0); setScore(0); setPicked(null); setResult(null) }, [round, level])
  const q = questions[i]
  useEffect(() => { if (q) speak(q.word.hanzi) }, [q])

  const finished = questions.length > 0 && i >= questions.length
  useEffect(() => {
    if (!finished) return
    reportGame('listen', score, questions.length).then((r) => { setResult(r); reward(r) }).catch(() => {})
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [finished])

  function choose(id: string) {
    if (picked) return
    setPicked(id)
    speak(q.options.find((o) => o.id === id)!.hanzi)
    if (id === q.word.id) { setScore((s) => s + 1); mascot('หูดีมาก!', 'happy', 1500) }
    else mascot('ฟังอีกรอบนะ', 'sad', 1800)
  }

  return (
    <GameFrame title="ฟังแล้วเลือก" zh="听力" hint="ฟังเสียงแล้วเลือกตัวอักษรจีนที่ได้ยิน (ต้องเปิดเสียงเครื่อง)">
      <LevelPicker level={level} onChange={setLevel} />
      {isLoading && <Loading inline />}
      {!isLoading && questions.length === 0 && <p className="card-frame p-6 text-center">ระดับนี้มีคำศัพท์น้อยเกินไป</p>}
      {q && !finished && (
        <>
          <div className="space-y-3">
            <div className="flex items-center justify-between"><Pill>ข้อ {i + 1} / {questions.length}</Pill><Pill icon={Check} tone="gold">คะแนน {score}</Pill></div>
            <ProgressBar value={i} max={questions.length} />
          </div>
          <div className="card-frame flex flex-col items-center gap-3 p-8">
            <SpeakButton text={q.word.hanzi} size="lg" />
            <p className="text-ink/60">กดเพื่อฟังอีกครั้ง</p>
            {picked && <p className="rounded-full bg-vermilion/10 px-4 py-1 font-medium text-vermilion">{show ? `${q.word.pinyin} · ` : ''}{q.word.meaning_th}</p>}
          </div>
          <div className="grid grid-cols-2 gap-3">
            {q.options.map((o) => {
              const ok = o.id === q.word.id
              const st = tileState(!!picked, ok, o.id === picked)
              return (
                <button key={o.id} onClick={() => choose(o.id)} className={`relative rounded-2xl p-4 font-hanzi text-3xl font-bold shadow-sm transition ${st}`}>
                  {picked && (ok || o.id === picked) && <span className={`absolute right-2 top-2 flex h-6 w-6 items-center justify-center rounded-full text-white ${ok ? 'bg-emerald-500' : 'bg-rose-500'}`}>{ok ? <Check size={14} strokeWidth={3} /> : <X size={14} strokeWidth={3} />}</span>}
                  <Py value={o.pinyin || py(o.hanzi)} className="block text-xs font-normal text-vermilion" />{o.hanzi}
                </button>
              )
            })}
          </div>
          {picked && <div className="text-right"><Button className="inline-flex items-center gap-1" onClick={() => { setI((n) => n + 1); setPicked(null) }}>ข้อต่อไป <ChevronRight size={18} /></Button></div>}
        </>
      )}
      <ResultModal open={finished} good={score / Math.max(1, questions.length) >= 0.6} title="จบเกม!" reward={result} lines={[`ได้ ${score} / ${questions.length} ข้อ`]}
        onAgain={() => setRound((r) => r + 1)} onClose={() => setI(0)} />
    </GameFrame>
  )
}
