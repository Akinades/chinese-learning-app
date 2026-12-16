import { useEffect, useMemo, useState } from 'react'
import Py from '../../components/Py'
import type { Reward } from '../../lib/api'
import { shuffle } from '../../lib/util'
import { speak } from '../../lib/speech'
import { useReward } from '../../components/useReward'
import Loading from '../../components/Loading'
import { Check, Footprints, Timer } from 'lucide-react'
import { GameFrame, LevelPicker, Pill, ProgressBar, ResultModal, reportGame, useLevelWords } from './shared'

const PAIRS = 6
type Tile = { key: string; wordId: string; text: string; kind: 'zh' | 'th' }

export default function MatchGame() {
  const { level, setLevel, words, isLoading } = useLevelWords()
  const reward = useReward()
  const [round, setRound] = useState(0)
  const [picked, setPicked] = useState<Tile | null>(null)
  const [done, setDone] = useState<Set<string>>(new Set())
  const [wrong, setWrong] = useState<string[]>([])
  const [moves, setMoves] = useState(0)
  const [seconds, setSeconds] = useState(0)
  const [result, setResult] = useState<Reward | null>(null)
  const [finished, setFinished] = useState(false)

  const tiles = useMemo<Tile[]>(() => {
    if (!words || words.length < PAIRS) return []
    const chosen = shuffle(words).slice(0, PAIRS)
    return shuffle(chosen.flatMap((w) => [
      { key: w.id + 'z', wordId: w.id, text: w.hanzi, kind: 'zh' as const },
      { key: w.id + 't', wordId: w.id, text: w.meaning_th, kind: 'th' as const },
    ]))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [words, round])

  useEffect(() => { setPicked(null); setDone(new Set()); setMoves(0); setSeconds(0); setFinished(false); setResult(null) }, [round, level])
  useEffect(() => {
    if (finished || tiles.length === 0) return
    const t = setInterval(() => setSeconds((s) => s + 1), 1000)
    return () => clearInterval(t)
  }, [finished, tiles.length, round])

  function tap(t: Tile) {
    if (done.has(t.wordId) || wrong.length || picked?.key === t.key) return
    if (t.kind === 'zh') speak(t.text)
    if (!picked) return setPicked(t)
    if (picked.kind === t.kind) return setPicked(t) // same side → switch selection
    setMoves((m) => m + 1)
    if (picked.wordId === t.wordId) {
      const next = new Set(done).add(t.wordId)
      setDone(next); setPicked(null)
      if (next.size === PAIRS) {
        setFinished(true)
        const score = Math.max(0, Math.round(PAIRS * (PAIRS / Math.max(PAIRS, moves + 1))))
        reportGame('match', score, PAIRS).then((r) => { setResult(r); reward(r) }).catch(() => {})
      }
    } else {
      setWrong([picked.key, t.key]); setPicked(null)
      setTimeout(() => setWrong([]), 600)
    }
  }

  return (
    <GameFrame title="จับคู่คำศัพท์" zh="配对" hint="จับคู่ตัวอักษรจีนกับความหมายภาษาไทยให้ครบ ยิ่งผิดน้อยยิ่งได้ XP มาก">
      <LevelPicker level={level} onChange={setLevel} />
      {isLoading && <Loading inline />}
      {!isLoading && tiles.length === 0 && <p className="card-frame p-6 text-center">ระดับนี้มีคำศัพท์น้อยเกินไป</p>}
      {tiles.length > 0 && (
        <>
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <Pill icon={Timer}>{seconds} วินาที</Pill><Pill icon={Footprints}>เดิน {moves} ครั้ง</Pill><Pill icon={Check} tone="gold">จับคู่ {done.size}/{PAIRS}</Pill>
            </div>
            <ProgressBar value={done.size} max={PAIRS} />
          </div>
          <div className="grid grid-cols-3 gap-3">
            {tiles.map((t, ti) => {
              const isDone = done.has(t.wordId)
              const state = isDone ? 'animate-bounce-in bg-emerald-50 ring-2 ring-emerald-500 text-emerald-900 opacity-70'
                : wrong.includes(t.key) ? 'animate-shake bg-rose-50 ring-2 ring-rose-500'
                : picked?.key === t.key ? 'bg-vermilion/10 ring-2 ring-vermilion shadow-lg -translate-y-0.5'
                : 'bg-white ring-2 ring-gold-light hover:-translate-y-0.5 hover:ring-vermilion hover:shadow-md'
              return (
                <button key={`${round}-${t.key}`} disabled={isDone} onClick={() => tap(t)} style={{ animationDelay: isDone || wrong.length ? undefined : `${ti * 45}ms` }}
                  className={`flex min-h-24 items-center justify-center rounded-2xl p-2 text-center shadow-sm transition ${state} ${t.kind === 'zh' ? 'font-hanzi text-2xl font-bold' : 'text-sm font-medium'}`}>
                  {t.kind === 'zh' ? <span className="flex flex-col items-center"><Py text={t.text} className="text-xs font-normal text-vermilion" />{t.text}</span> : t.text}
                </button>
              )
            })}
          </div>
        </>
      )}
      <ResultModal open={finished} title="จับคู่ครบแล้ว!" reward={result}
        lines={[`ใช้เวลา ${seconds} วินาที`, `เดินทั้งหมด ${moves} ครั้ง (ต่ำสุด ${PAIRS})`]}
        onAgain={() => setRound((r) => r + 1)} onClose={() => setFinished(false)} />
    </GameFrame>
  )
}
