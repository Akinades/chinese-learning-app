import { Progress, UserCard, Word, Deck } from './models.js'

export const bangkokDate = (d = new Date()) =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Bangkok' }).format(d) // YYYY-MM-DD

const dayDiff = (a: string, b: string) => Math.round((Date.parse(b) - Date.parse(a)) / 86_400_000)

export const levelFor = (xp: number) => Math.floor(Math.sqrt(xp / 50)) + 1
export const xpForLevel = (lv: number) => (lv - 1) ** 2 * 50

export type ActivityType = 'review' | 'quiz' | 'game' | 'lesson'
export type ActivityInput = {
  type: ActivityType
  rating?: number
  score?: number
  total?: number
  game?: string
  lessonId?: string
}

export type Reward = {
  xpGained: number
  xp: number
  level: number
  leveledUp: boolean
  streak: number
  streakIncreased: boolean
  unlocked: string[]
}

type Ctx = { progress: InstanceType<typeof Progress>; userId: string }

export const ACHIEVEMENTS: { key: string; title: string; desc: string; icon: string; check: (c: Ctx) => boolean | Promise<boolean> }[] = [
  { key: 'first_review', icon: '初', title: 'ก้าวแรก', desc: 'ทบทวนการ์ดใบแรก', check: (c) => c.progress.counters!.reviews >= 1 },
  { key: 'reviews_100', icon: '百', title: 'ร้อยการ์ด', desc: 'ทบทวนครบ 100 ครั้ง', check: (c) => c.progress.counters!.reviews >= 100 },
  { key: 'reviews_500', icon: '勤', title: 'ขยันหมั่นเพียร', desc: 'ทบทวนครบ 500 ครั้ง', check: (c) => c.progress.counters!.reviews >= 500 },
  { key: 'streak_3', icon: '火', title: 'ไฟเริ่มติด', desc: 'เรียนต่อเนื่อง 3 วัน', check: (c) => c.progress.bestStreak >= 3 },
  { key: 'streak_7', icon: '周', title: 'หนึ่งสัปดาห์', desc: 'เรียนต่อเนื่อง 7 วัน', check: (c) => c.progress.bestStreak >= 7 },
  { key: 'streak_30', icon: '月', title: 'หนึ่งเดือนเต็ม', desc: 'เรียนต่อเนื่อง 30 วัน', check: (c) => c.progress.bestStreak >= 30 },
  { key: 'perfect_quiz', icon: '满', title: 'เต็มสิบ', desc: 'ทำแบบทดสอบได้คะแนนเต็ม', check: (c) => c.progress.counters!.perfectQuizzes >= 1 },
  { key: 'first_game', icon: '玩', title: 'นักเล่นเกม', desc: 'เล่นเกมครั้งแรก', check: (c) => c.progress.counters!.games >= 1 },
  { key: 'lessons_5', icon: '课', title: 'นักเรียนบทสนทนา', desc: 'เรียนบทสนทนาครบ 5 บท', check: (c) => c.progress.counters!.lessonsDone >= 5 },
  { key: 'level_5', icon: '五', title: 'เลเวล 5', desc: 'ไปถึงเลเวล 5', check: (c) => levelFor(c.progress.xp) >= 5 },
  { key: 'level_10', icon: '十', title: 'เลเวล 10', desc: 'ไปถึงเลเวล 10', check: (c) => levelFor(c.progress.xp) >= 10 },
  {
    key: 'hsk1_learner', icon: '一', title: 'นักเรียน HSK 1', desc: 'เรียนคำศัพท์ HSK 1 แล้วอย่างน้อย 80%',
    check: async (c) => {
      const deck = await Deck.findOne({ key: 'hsk1' })
      if (!deck) return false
      const ids = (await Word.find({ deck_id: deck._id }).select('_id')).map((w) => w._id)
      if (ids.length === 0) return false
      const learned = await UserCard.countDocuments({ user_id: c.userId, word_id: { $in: ids } })
      return learned / ids.length >= 0.8
    },
  },
]

function xpFor(a: ActivityInput): number {
  switch (a.type) {
    case 'review': return ({ 1: 2, 2: 5, 3: 10, 4: 12 } as Record<number, number>)[a.rating ?? 3] ?? 0
    case 'quiz': {
      const correct = clamp(a.score, a.total)
      return correct * 5 + (a.total && correct === a.total ? 20 : 0)
    }
    case 'game': {
      const total = a.total || 1
      return 10 + Math.round((clamp(a.score, total) / total) * 20)
    }
    case 'lesson': return 25 + (a.total ? Math.round(15 * (clamp(a.score, a.total) / Number(a.total))) : 0)
  }
}
const clamp = (n: unknown, max: unknown) => Math.max(0, Math.min(Number(n) || 0, Number(max) || 0))

export async function getProgress(userId: string) {
  return (await Progress.findOne({ user_id: userId })) ?? (await Progress.create({ user_id: userId }))
}

/** Applies an activity: XP, streak, counters, achievements. XP is always computed here, never taken from the client. */
export async function award(userId: string, a: ActivityInput): Promise<Reward> {
  const p = await getProgress(userId)
  const beforeLevel = levelFor(p.xp)

  // Streak
  const today = bangkokDate()
  let streakIncreased = false
  if (p.lastActiveDate !== today) {
    const gap = p.lastActiveDate ? dayDiff(p.lastActiveDate, today) : null
    p.streak = gap === 1 ? p.streak + 1 : 1
    streakIncreased = true
    p.lastActiveDate = today
    p.activeDays = (p.activeDays ?? 0) + 1
    p.bestStreak = Math.max(p.bestStreak, p.streak)
  }

  // Counters
  let gained = xpFor(a)
  if (a.type === 'review') p.counters!.reviews += 1
  if (a.type === 'quiz') {
    p.counters!.quizzes += 1
    if (a.total && clamp(a.score, a.total) === Number(a.total)) p.counters!.perfectQuizzes += 1
  }
  if (a.type === 'game') p.counters!.games += 1
  if (a.type === 'lesson') {
    const id = a.lessonId ?? ''
    if (id && p.completedLessons.includes(id)) gained = 0 // no XP farming the same lesson
    else {
      if (id) p.completedLessons.push(id)
      p.counters!.lessonsDone += 1
    }
  }
  p.xp += gained

  // Achievements
  const have = new Set(p.achievements.map((x) => x.key))
  const unlocked: string[] = []
  for (const ach of ACHIEVEMENTS) {
    if (!have.has(ach.key) && (await ach.check({ progress: p, userId }))) {
      p.achievements.push({ key: ach.key, at: new Date() })
      unlocked.push(ach.key)
    }
  }
  await p.save()

  const level = levelFor(p.xp)
  return { xpGained: gained, xp: p.xp, level, leveledUp: level > beforeLevel, streak: p.streak, streakIncreased, unlocked }
}
