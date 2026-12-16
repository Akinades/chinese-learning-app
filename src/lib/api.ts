const TOKEN_KEY = 'token'
const BASE = (import.meta.env.VITE_API_URL as string | undefined) ?? ''

export const getToken = () => localStorage.getItem(TOKEN_KEY)
export const setToken = (t: string | null) =>
  t ? localStorage.setItem(TOKEN_KEY, t) : localStorage.removeItem(TOKEN_KEY)

let refreshing: Promise<boolean> | null = null
/** Exchanges the httpOnly refresh cookie for a new short-lived access token. Concurrent callers share one request. */
function refreshAccessToken(): Promise<boolean> {
  refreshing ??= (async () => {
    try {
      const res = await fetch(BASE + '/api/auth/refresh', { method: 'POST', credentials: 'include' })
      if (!res.ok) return false
      const d = (await res.json()) as { token: string; user: AuthUser }
      setToken(d.token)
      localStorage.setItem('user', JSON.stringify(d.user))
      return true
    } catch { return false }
  })().finally(() => { refreshing = null })
  return refreshing
}

export async function api<T>(path: string, init: { method?: string; body?: unknown } = {}, retried = false): Promise<T> {
  const token = getToken()
  const res = await fetch(BASE + path, {
    method: init.method ?? 'GET',
    credentials: 'include',
    headers: {
      ...(init.body !== undefined && { 'Content-Type': 'application/json' }),
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: init.body !== undefined ? JSON.stringify(init.body) : undefined,
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    // Access token expired: refresh once and replay the request
    if (res.status === 401 && token && !retried && !path.startsWith('/api/auth/') && (await refreshAccessToken())) return api<T>(path, init, true)
    if (res.status === 401 && token && !path.startsWith('/api/auth/')) {
      setToken(null)
      window.dispatchEvent(new Event('auth-expired'))
    }
    throw new Error((data as { error?: string }).error ?? `HTTP ${res.status}`)
  }
  return data as T
}

export type Deck = { id: string; title: string; description: string | null; level: string | null; wordCount?: number; unlockedCount?: number }
export type Word = {
  id: string
  deck_id: string
  hanzi: string
  pinyin: string
  meaning_th: string
  example_zh: string | null
  example_th: string | null
  unlocked?: boolean
}
export type UserCardRow = {
  user_id: string
  word_id: string
  due: string
  stability: number
  difficulty: number
  elapsed_days: number
  scheduled_days: number
  learning_steps: number
  reps: number
  lapses: number
  state: number
  last_review: string | null
}
export type AuthUser = { id: string; email: string; name?: string; role: 'user' | 'admin' }
export const NO_NAME = 'นักเรียนไร้นาม'
export const displayName = (u?: { name?: string | null } | null) => u?.name?.trim() || NO_NAME
export type Profile = { id: string; email: string; name: string; role: 'user' | 'admin'; createdAt: string; activeDays: number }
export type Session = { token: string; user: AuthUser }

export type Reward = {
  xpGained: number
  xp: number
  level: number
  leveledUp: boolean
  streak: number
  streakIncreased: boolean
  unlocked: string[]
}
export type Dashboard = {
  progress: {
    xp: number; level: number; levelStartXp: number; nextLevelXp: number
    streak: number; bestStreak: number; dailyGoal: number
    counters: { reviews: number; quizzes: number; perfectQuizzes: number; games: number; lessonsDone: number }
  }
  today: number
  last7: { date: string; count: number }[]
  levels: { level: string; deckId: string; title: string; total: number; learned: number }[]
  achievements: { key: string; at: string }[]
  catalog: { key: string; title: string; desc: string; icon: string }[]
}
export type LessonSummary = {
  id: string; level: string; order: number; kind: 'lesson' | 'foundation'
  title_zh: string; title_th: string; summary_th: string
  lineCount: number; vocabCount: number; grammarCount: number
  done: boolean; locked: boolean
}
export type LessonLine = { speaker: 'A' | 'B'; zh: string; pinyin: string; th: string; tokens: string[] }
export type GrammarPoint = { title_th: string; pattern: string; explain_th: string; examples: { zh: string; pinyin: string; th: string }[] }
export type FoundationSection = { title_th: string; intro_th: string; items: { zh: string; pinyin: string; th: string; note?: string }[] }
export type FoundationQuiz = { prompt_th: string; speak?: string; options: string[]; answer: number }
export type LessonVocab = { hanzi: string; pinyin: string; meaning_th: string; example_zh?: string; example_th?: string }
export type Lesson = {
  id: string; level: string; order: number; kind: 'lesson' | 'foundation'
  title_zh: string; title_th: string; summary_th: string
  lines: LessonLine[]
  vocab: LessonVocab[]
  grammar: GrammarPoint[]
  sections: FoundationSection[]
  quiz: FoundationQuiz[]
}
