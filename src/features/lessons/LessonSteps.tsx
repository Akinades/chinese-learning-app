import { useEffect, useState } from 'react'
import Py from '../../components/Py'
import type { FoundationSection, GrammarPoint, LessonVocab } from '../../lib/api'
import { speak } from '../../lib/speech'
import SpeakButton from '../../components/SpeakButton'
import { ArrowLeft, ArrowRight, Check } from 'lucide-react'
import { Button } from '../../components/ui'

/** One new word at a time (learn, not rate) with sound and an example sentence. */
export function VocabStep({ vocab, onDone }: { vocab: LessonVocab[]; onDone: () => void }) {
  const [i, setI] = useState(0)
  const v = vocab[i]
  useEffect(() => { if (v) speak(v.hanzi) }, [v])
  if (!v) return <p className="text-center text-ink/60">บทนี้ไม่มีคำศัพท์ใหม่</p>
  return (
    <div className="space-y-4">
      <p className="text-center text-sm text-ink/60">คำศัพท์ใหม่ {i + 1} / {vocab.length}</p>
      <div key={i} className="card-frame animate-rise relative flex min-h-72 flex-col items-center justify-center gap-2 overflow-hidden p-8 text-center"><span className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-gold via-vermilion to-gold" />
        <span className="font-hanzi text-7xl font-bold sm:text-8xl">{v.hanzi}</span>
        <Py value={v.pinyin} className="text-2xl font-medium text-vermilion" />
        <span className="text-xl">{v.meaning_th}</span>
        <SpeakButton text={v.hanzi} size="lg" />
        {v.example_zh && (
          <span className="mt-2 flex items-center gap-2 border-t border-ink/10 pt-3 text-sm text-ink/70">
            <span><span className="font-hanzi text-base">{v.example_zh}</span><br />{v.example_th}</span>
            <SpeakButton text={v.example_zh} size="sm" />
          </span>
        )}
      </div>
      <div className="flex justify-between">
        <Button variant="ghost" disabled={i === 0} onClick={() => setI(i - 1)}><ArrowLeft size={16} className="mr-1.5 inline" />ก่อนหน้า</Button>
        {i + 1 < vocab.length ? <Button onClick={() => setI(i + 1)}>ถัดไป<ArrowRight size={16} className="ml-1.5 inline" /></Button> : <Button variant="gold" onClick={onDone}><Check size={16} className="mr-1.5 inline" />เรียนครบแล้ว</Button>}
      </div>
      <div className="flex justify-center gap-1.5">{vocab.map((_, k) => <span key={k} className={`h-2 w-2 rounded-full ${k === i ? 'bg-vermilion' : 'bg-paper-dark'}`} />)}</div>
    </div>
  )
}

export function GrammarStep({ points }: { points: GrammarPoint[] }) {
  return (
    <div className="stagger space-y-5">
      {points.map((g, i) => (
        <section key={i} className="card-frame space-y-3 p-5">
          <h3 className="font-hanzi text-xl font-bold">{i + 1}. {g.title_th}</h3>
          <p className="inline-block rounded-xl bg-vermilion/10 px-3 py-1.5 font-hanzi text-lg font-bold text-vermilion">{g.pattern}</p>
          <p className="leading-relaxed text-ink/80">{g.explain_th}</p>
          <div className="space-y-2">
            {g.examples.map((e, k) => (
              <div key={k} className="flex items-start gap-2 rounded-2xl bg-paper px-3.5 py-2.5">
                <div className="flex-1">
                  <p className="font-hanzi text-lg font-bold">{e.zh}</p>
                  <Py value={e.pinyin} as="p" className="text-sm text-vermilion" />
                  <p className="text-sm text-ink/70">{e.th}</p>
                </div>
                <SpeakButton text={e.zh} size="sm" />
              </div>
            ))}
          </div>
        </section>
      ))}
    </div>
  )
}

export function FoundationSectionView({ section }: { section: FoundationSection }) {
  return (
    <div className="space-y-4">
      <div>
        <h3 className="font-hanzi text-2xl font-bold">{section.title_th}</h3>
        <p className="mt-1 leading-relaxed text-ink/70">{section.intro_th}</p>
      </div>
      <div className="stagger grid gap-3 sm:grid-cols-2">
        {section.items.map((it, i) => (
          <div key={i} className="card-frame flex items-start gap-3 p-4">
            <div className="flex-1">
              <p className="font-hanzi text-2xl font-black">{it.zh}</p>
              <p className="text-vermilion">{it.pinyin}</p>
              <p className="text-sm">{it.th}</p>
              {it.note && <p className="mt-1 text-xs text-ink/60">{it.note}</p>}
            </div>
            <SpeakButton text={it.zh} size="sm" />
          </div>
        ))}
      </div>
    </div>
  )
}
