import type { FoundationQuiz, Lesson, LessonVocab, Word } from '../../lib/api'
import { shuffle } from '../../lib/util'

export type Question =
  | { kind: 'choice'; wordId?: string; prompt: string; big?: string; speak?: string; hint?: string; options: string[]; answer: number; optionClass?: string }
  | { kind: 'type'; wordId?: string; prompt: string; big: string; hint?: string; speak?: string; answer: string }
  | { kind: 'order'; th: string; zh: string; tokens: string[] }
  | { kind: 'pairs'; pairs: { zh: string; pinyin: string; th: string }[] }

type W = Pick<Word, 'hanzi' | 'pinyin' | 'meaning_th'>
const PUNCT = /[，。？！、；：“”‘’,.?!;:\s]/g

/** Builds options with exactly one correct item in a random position. */
export function withAnswer<T>(correct: T, distractors: T[], eq: (a: T, b: T) => boolean = (a, b) => a === b) {
  const uniq: T[] = []
  for (const d of shuffle(distractors)) if (!eq(d, correct) && !uniq.some((u) => eq(u, d))) uniq.push(d)
  const opts = shuffle([correct, ...uniq.slice(0, 3)])
  return { options: opts, answer: opts.findIndex((o) => eq(o, correct)) }
}

/** ~14 mixed questions built from a lesson's new words and dialogue lines. */
export function buildExercises(lesson: Lesson, levelWords: W[]): Question[] {
  const pool: W[] = levelWords.length >= 8 ? levelWords : [...levelWords, ...lesson.vocab]
  const vocab: LessonVocab[] = shuffle(lesson.vocab)
  const qs: Question[] = []

  // 1) hanzi -> Thai meaning
  for (const v of vocab.slice(0, 4)) {
    const { options, answer } = withAnswer(v.meaning_th, pool.map((w) => w.meaning_th))
    qs.push({ kind: 'choice', prompt: 'คำนี้แปลว่าอะไร?', big: v.hanzi, hint: v.pinyin, speak: v.hanzi, options, answer })
  }
  // 2) listen -> hanzi
  for (const v of shuffle(lesson.vocab).slice(0, 3)) {
    const { options, answer } = withAnswer(v.hanzi, pool.map((w) => w.hanzi))
    qs.push({ kind: 'choice', prompt: 'ฟังแล้วเลือกตัวอักษรที่ได้ยิน', speak: v.hanzi, options, answer, optionClass: 'font-hanzi text-3xl font-bold' })
  }
  // 3) Thai -> hanzi
  for (const v of shuffle(lesson.vocab).slice(0, 2)) {
    const { options, answer } = withAnswer(v.hanzi, pool.map((w) => w.hanzi))
    qs.push({ kind: 'choice', prompt: `"${v.meaning_th}" ภาษาจีนคือคำไหน?`, options, answer, optionClass: 'font-hanzi text-3xl font-bold' })
  }
  // 4) cloze from dialogue lines
  const lines = shuffle(lesson.lines.filter((l) => l.tokens.filter((t) => !PUNCT.test(t)).length >= 3))
  const tokenPool = [...new Set([...lesson.lines.flatMap((l) => l.tokens), ...pool.map((w) => w.hanzi)])]
  for (const l of lines.slice(0, 2)) {
    const pick = shuffle(l.tokens.map((t, i) => ({ t, i })).filter((x) => !PUNCT.test(x.t)))[0]
    const { options, answer } = withAnswer(pick.t, tokenPool)
    const shown = l.tokens.map((t, i) => (i === pick.i ? '＿＿' : t)).join(' ')
    qs.push({ kind: 'choice', prompt: 'เติมคำในช่องว่าง', big: shown, hint: l.th, speak: l.zh, options, answer, optionClass: 'font-hanzi text-2xl font-bold' })
  }
  // 5) sentence ordering
  for (const l of lines.slice(2, 4).length ? lines.slice(2, 4) : lines.slice(0, 1)) {
    qs.push({ kind: 'order', th: l.th, zh: l.zh, tokens: l.tokens })
  }
  // 6) matching pairs
  const pairWords = shuffle(lesson.vocab).slice(0, 4)
  if (pairWords.length >= 3) qs.push({ kind: 'pairs', pairs: pairWords.map((v) => ({ zh: v.hanzi, pinyin: v.pinyin, th: v.meaning_th })) })

  // Interleave types so the same kind doesn't repeat back-to-back too often
  const keyOf = (q: Question) => (q.kind !== 'choice' ? q.kind : q.big ? 'big' : q.speak ? 'listen' : 'reverse')
  const byKind = new Map<string, Question[]>()
  for (const q of qs) byKind.set(keyOf(q), [...(byKind.get(keyOf(q)) ?? []), q])
  const lists = [...byKind.values()]
  const out: Question[] = []
  while (lists.some((l) => l.length)) for (const l of lists) { const q = l.shift(); if (q) out.push(q) }
  return out
}

export function foundationQuestions(quiz: FoundationQuiz[]): Question[] {
  return quiz.map((q) => ({ kind: 'choice', prompt: q.prompt_th, speak: q.speak, options: q.options, answer: q.answer }))
}
