export type WordSeed = {
  hanzi: string
  pinyin: string // with tone marks, e.g. "nǐ hǎo"
  meaning_th: string // short Thai gloss
  example_zh: string
  example_th: string
}

export type LineSeed = {
  speaker: 'A' | 'B'
  zh: string
  pinyin: string // tone marks, words separated by spaces
  th: string
  tokens: string[] // zh split into words; tokens.join('') must equal zh with punctuation removed
}

export type LessonSeed = {
  order: number // 1..n within the level
  title_zh: string
  title_th: string
  summary_th: string // one sentence
  lines: LineSeed[] // 6-8 lines
  vocab: string[] // hanzi of key words used in the dialogue
  grammar?: GrammarPoint[] // optional: seeded directly (used by the LIFE path)
}

export type LevelContent = {
  level: 'LIFE' | 'HSK1' | 'HSK2' | 'HSK3' | 'HSK4' | 'HSK5'
  key: 'life' | 'hsk1' | 'hsk2' | 'hsk3' | 'hsk4' | 'hsk5'
  title: string
  description: string
  words: WordSeed[]
  lessons: LessonSeed[]
}

// ---- Real-lesson content (grammar notes + foundation lessons) ----
export type GrammarExample = { zh: string; pinyin: string; th: string }
export type GrammarPoint = {
  title_th: string // short Thai title, e.g. "ประโยค 是 (เป็น/คือ)"
  pattern: string // pattern with placeholders, e.g. "A + 是 + B"
  explain_th: string // 2-4 sentences of clear Thai explanation, incl. common mistakes
  examples: GrammarExample[] // 3 examples (HSK-level appropriate)
}

export type FoundationItem = { zh: string; pinyin: string; th: string; note?: string }
export type FoundationSection = { title_th: string; intro_th: string; items: FoundationItem[] }
export type FoundationQuiz = {
  prompt_th: string // question shown to the learner (Thai)
  speak?: string // Chinese text played aloud for listening questions (optional)
  options: string[] // 3-4 options
  answer: number // index into options
}
export type FoundationLesson = {
  order: number // 1..3
  title_zh: string
  title_th: string
  summary_th: string
  sections: FoundationSection[] // 3-5 sections
  quiz: FoundationQuiz[] // 8-10 questions
}
