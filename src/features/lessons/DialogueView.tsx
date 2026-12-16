import { Play, Square, Turtle } from 'lucide-react'
import { usePinyin } from '../../lib/pinyinPref'
import { useEffect, useRef, useState } from 'react'
import type { Lesson } from '../../lib/api'
import { speak, speakSequence, stopSpeaking } from '../../lib/speech'
import { py } from '../../lib/pinyin'
import SpeakButton from '../../components/SpeakButton'
import { Seal } from '../../components/art'
import { Button } from '../../components/ui'

export default function DialogueView({ lesson }: { lesson: Lesson }) {
  const { show: showPinyin, toggle: togglePinyin } = usePinyin()
  const [showTh, setShowTh] = useState(true)
  const [slow, setSlow] = useState(false)
  const [current, setCurrent] = useState(-1)
  const linesRef = useRef<(HTMLDivElement | null)[]>([])

  useEffect(() => () => stopSpeaking(), [])
  useEffect(() => { if (current >= 0) linesRef.current[current]?.scrollIntoView({ block: 'center', behavior: 'smooth' }) }, [current])

  const rate = slow ? 0.6 : 0.9
  const playAll = () => speakSequence(lesson.lines.map((l) => l.zh), { rate, onLine: setCurrent })
  const toggle = 'rounded-full border px-3 py-1 text-sm transition'

  return (
    <div className="space-y-4">
      <div className="sticky top-0 z-10 flex flex-wrap items-center gap-2 rounded-xl bg-paper/95 py-2 backdrop-blur">
        <Button onClick={playAll}><Play size={15} fill="currentColor" className="mr-1.5 inline" />ฟังทั้งบท</Button>
        <Button variant="ghost" onClick={() => { stopSpeaking(); setCurrent(-1) }}><Square size={14} fill="currentColor" className="mr-1.5 inline" />หยุด</Button>
        <button onClick={() => setSlow(!slow)} className={`${toggle} ${slow ? 'border-vermilion bg-vermilion text-white' : 'border-ink/10 bg-white'}`}><Turtle size={15} className="mr-1 inline" />ช้า</button>
        <button onClick={() => togglePinyin()} className={`${toggle} ${showPinyin ? 'border-vermilion/30 bg-vermilion/10 text-vermilion' : 'border-ink/10 bg-white'}`}>พินอิน</button>
        <button onClick={() => setShowTh(!showTh)} className={`${toggle} ${showTh ? 'border-vermilion/30 bg-vermilion/10 text-vermilion' : 'border-ink/10 bg-white'}`}>คำแปล</button>
      </div>
      <div className="space-y-3">
        {lesson.lines.map((l, i) => {
          const right = l.speaker === 'B'
          return (
            <div key={i} ref={(el) => { linesRef.current[i] = el }} className={`flex items-end gap-2 ${right ? 'flex-row-reverse' : ''}`}>
              <Seal char={l.speaker} className="h-9 w-9 text-lg" />
              <div className={`max-w-[80%] rounded-2xl border px-4 py-3 shadow-sm transition ${current === i ? 'border-vermilion bg-vermilion/10 ring-2 ring-vermilion/30' : 'border-gold-light bg-white'} ${right ? 'rounded-br-sm' : 'rounded-bl-sm'}`}>
                <div className="flex items-start gap-2">
                  <div>
                    <p className="flex flex-wrap items-end gap-x-1.5 font-hanzi">
                      {l.tokens.map((t, k) => (
                        <button key={k} type="button" onClick={() => speak(t, { rate })} title="แตะเพื่อฟังคำนี้" className="flex flex-col items-center rounded px-0.5 transition hover:bg-vermilion/10">
                          {showPinyin && <span className="font-sans text-xs text-vermilion">{py(t)}</span>}
                          <span className="text-xl font-bold leading-snug">{t}</span>
                        </button>
                      ))}
                      <span className="pb-0.5 text-xl font-bold">{l.zh.match(/[，。？！、；：…]+$/)?.[0] ?? ''}</span>
                    </p>
                    {showTh && <p className="mt-1 text-sm text-ink/70">{l.th}</p>}
                  </div>
                  <SpeakButton text={l.zh} rate={rate} size="sm" />
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
