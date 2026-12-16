import 'dotenv/config'
import express, { type NextFunction, type Request, type Response } from 'express'
import cors from 'cors'
import fs from 'node:fs'
import path from 'node:path'
import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { Deck, Lesson, ReviewLog, User, UserCard, Word } from './models.js'
import { Progress } from './models.js'
import { ACHIEVEMENTS, award, bangkokDate, getProgress, levelFor, xpForLevel } from './progress.js'
import { seedContent } from './seed.js'

async function ensureAdmin() {
  const name = process.env.ADMIN_USER ?? 'admin'
  if (await User.exists({ email: name })) return
  await User.create({ email: name, passwordHash: await bcrypt.hash(process.env.ADMIN_PASSWORD ?? 'admin2022', 10), role: 'admin' })
  console.log(`Created admin user "${name}"`)
}

const { MONGODB_URI, MONGODB_DB = 'chinese_learning', JWT_SECRET, PORT = '4100' } = process.env
if (!MONGODB_URI || !JWT_SECRET) throw new Error('ต้องตั้งค่า MONGODB_URI และ JWT_SECRET ใน .env')

const app = express()
app.use(cors())
app.use(express.json())

type AuthedRequest = Request & { userId: string }
const wrap = (fn: (req: AuthedRequest, res: Response) => Promise<unknown>) =>
  (req: Request, res: Response, next: NextFunction) => fn(req as AuthedRequest, res).catch(next)

function auth(req: Request, res: Response, next: NextFunction) {
  const h = req.headers.authorization
  if (!h?.startsWith('Bearer ')) return void res.status(401).json({ error: 'ไม่ได้เข้าสู่ระบบ' })
  try {
    const p = jwt.verify(h.slice(7), JWT_SECRET!) as { userId: string }
    ;(req as AuthedRequest).userId = p.userId
    next()
  } catch {
    res.status(401).json({ error: 'เซสชันหมดอายุ กรุณาเข้าสู่ระบบใหม่' })
  }
}

const sign = (u: { id: string; email: string; role?: string | null }) => ({
  token: jwt.sign({ userId: u.id, email: u.email }, JWT_SECRET!, { expiresIn: '30d' }),
  user: { id: u.id, email: u.email, role: u.role ?? 'user' },
})

app.post('/api/auth/signup', wrap(async (req, res) => {
  const { email, password } = req.body ?? {}
  if (typeof email !== 'string' || !email.includes('@')) return res.status(400).json({ error: 'อีเมลไม่ถูกต้อง' })
  if (typeof password !== 'string' || password.length < 6) return res.status(400).json({ error: 'รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร' })
  if (await User.exists({ email: email.toLowerCase().trim() })) return res.status(409).json({ error: 'อีเมลนี้ถูกใช้แล้ว' })
  const u = await User.create({ email, passwordHash: await bcrypt.hash(password, 10) })
  res.status(201).json(sign(u))
}))

app.post('/api/auth/login', wrap(async (req, res) => {
  const { email, password } = req.body ?? {}
  const u = typeof email === 'string' ? await User.findOne({ email: email.toLowerCase().trim() }) : null
  if (!u || typeof password !== 'string' || !(await bcrypt.compare(password, u.passwordHash)))
    return res.status(401).json({ error: 'อีเมลหรือรหัสผ่านไม่ถูกต้อง' })
  res.json(sign(u))
}))

async function adminOnly(req: Request, res: Response, next: NextFunction) {
  try {
    const u = await User.findById((req as AuthedRequest).userId).select('role')
    if (u?.role !== 'admin') return void res.status(403).json({ error: 'เฉพาะผู้ดูแลระบบ' })
    next()
  } catch (e) { next(e) }
}

const publicUser = (u: { id: string; email: string; role?: string | null; createdAt?: Date }) =>
  ({ id: u.id, email: u.email, role: u.role ?? 'user', createdAt: u.createdAt })

app.get('/api/admin/users', auth, adminOnly, wrap(async (_req, res) => {
  const users = await User.find().sort({ createdAt: 1 })
  const counts = await UserCard.aggregate([{ $group: { _id: '$user_id', n: { $sum: 1 } } }])
  const byUser = new Map(counts.map((c) => [String(c._id), c.n as number]))
  res.json(users.map((u) => ({ ...publicUser(u), cards: byUser.get(u.id) ?? 0 })))
}))

app.post('/api/admin/users', auth, adminOnly, wrap(async (req, res) => {
  const { email, password, role } = req.body ?? {}
  if (typeof email !== 'string' || email.trim().length < 3) return res.status(400).json({ error: 'ชื่อผู้ใช้/อีเมลไม่ถูกต้อง' })
  if (typeof password !== 'string' || password.length < 6) return res.status(400).json({ error: 'รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร' })
  if (await User.exists({ email: email.toLowerCase().trim() })) return res.status(409).json({ error: 'ชื่อนี้ถูกใช้แล้ว' })
  const u = await User.create({ email, passwordHash: await bcrypt.hash(password, 10), role: role === 'admin' ? 'admin' : 'user' })
  res.status(201).json({ ...publicUser(u), cards: 0 })
}))

app.patch('/api/admin/users/:id', auth, adminOnly, wrap(async (req, res) => {
  const id = String(req.params.id)
  const { password, role } = req.body ?? {}
  const u = mongoose.isValidObjectId(id) ? await User.findById(id) : null
  if (!u) return res.status(404).json({ error: 'ไม่พบผู้ใช้' })
  if (role !== undefined) {
    if (role !== 'user' && role !== 'admin') return res.status(400).json({ error: 'สิทธิ์ไม่ถูกต้อง' })
    if (u.id === req.userId && role !== 'admin') return res.status(400).json({ error: 'ลดสิทธิ์ตัวเองไม่ได้' })
    u.role = role
  }
  if (password !== undefined) {
    if (typeof password !== 'string' || password.length < 6) return res.status(400).json({ error: 'รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร' })
    u.passwordHash = await bcrypt.hash(password, 10)
  }
  await u.save()
  res.json(publicUser(u))
}))

app.delete('/api/admin/users/:id', auth, adminOnly, wrap(async (req, res) => {
  const id = String(req.params.id)
  if (id === req.userId) return res.status(400).json({ error: 'ลบตัวเองไม่ได้' })
  if (!mongoose.isValidObjectId(id)) return res.status(404).json({ error: 'ไม่พบผู้ใช้' })
  await Promise.all([User.deleteOne({ _id: id }), UserCard.deleteMany({ user_id: id }), ReviewLog.deleteMany({ user_id: id }), Progress.deleteMany({ user_id: id })])
  res.json({ ok: true })
}))

app.get('/api/decks', auth, wrap(async (_req, res) => {
  const [decks, counts] = await Promise.all([
    Deck.find().sort({ createdAt: 1 }),
    Word.aggregate([{ $group: { _id: '$deck_id', n: { $sum: 1 } } }]),
  ])
  const byDeck = new Map(counts.map((c) => [String(c._id), c.n as number]))
  res.json(decks.map((d) => ({ ...d.toJSON(), wordCount: byDeck.get(d.id) ?? 0 })))
}))

const str = (v: unknown) => (typeof v === 'string' ? v.trim() : '')
const opt = (v: unknown) => str(v) || undefined

app.post('/api/admin/decks', auth, adminOnly, wrap(async (req, res) => {
  const title = str(req.body?.title)
  if (!title) return res.status(400).json({ error: 'กรุณากรอกชื่อชุดคำศัพท์' })
  const d = await Deck.create({ title, description: opt(req.body?.description), level: opt(req.body?.level) })
  res.status(201).json({ ...d.toJSON(), wordCount: 0 })
}))

app.patch('/api/admin/decks/:id', auth, adminOnly, wrap(async (req, res) => {
  const id = String(req.params.id)
  const title = str(req.body?.title)
  if (!title) return res.status(400).json({ error: 'กรุณากรอกชื่อชุดคำศัพท์' })
  const d = mongoose.isValidObjectId(id)
    ? await Deck.findByIdAndUpdate(id, { title, description: str(req.body?.description), level: str(req.body?.level) }, { new: true })
    : null
  if (!d) return res.status(404).json({ error: 'ไม่พบชุดคำศัพท์' })
  res.json(d)
}))

async function deleteWords(filter: Record<string, unknown>) {
  const ids = (await Word.find(filter).select('_id')).map((w) => w._id)
  await Promise.all([
    UserCard.deleteMany({ word_id: { $in: ids } }),
    ReviewLog.deleteMany({ word_id: { $in: ids } }),
    Word.deleteMany({ _id: { $in: ids } }),
  ])
}

app.delete('/api/admin/decks/:id', auth, adminOnly, wrap(async (req, res) => {
  const id = String(req.params.id)
  if (!mongoose.isValidObjectId(id)) return res.status(404).json({ error: 'ไม่พบชุดคำศัพท์' })
  await deleteWords({ deck_id: id })
  await Deck.deleteOne({ _id: id })
  res.json({ ok: true })
}))

function wordFields(b: Record<string, unknown> | undefined) {
  const w = { hanzi: str(b?.hanzi), pinyin: str(b?.pinyin), meaning_th: str(b?.meaning_th), example_zh: str(b?.example_zh), example_th: str(b?.example_th) }
  return w.hanzi && w.pinyin && w.meaning_th ? w : null
}

app.post('/api/admin/decks/:id/words', auth, adminOnly, wrap(async (req, res) => {
  const id = String(req.params.id)
  const w = wordFields(req.body)
  if (!w) return res.status(400).json({ error: 'กรุณากรอกตัวอักษรจีน พินอิน และความหมาย' })
  if (!mongoose.isValidObjectId(id) || !(await Deck.exists({ _id: id }))) return res.status(404).json({ error: 'ไม่พบชุดคำศัพท์' })
  res.status(201).json(await Word.create({ ...w, deck_id: id }))
}))

app.patch('/api/admin/words/:id', auth, adminOnly, wrap(async (req, res) => {
  const id = String(req.params.id)
  const w = wordFields(req.body)
  if (!w) return res.status(400).json({ error: 'กรุณากรอกตัวอักษรจีน พินอิน และความหมาย' })
  const doc = mongoose.isValidObjectId(id) ? await Word.findByIdAndUpdate(id, w, { new: true }) : null
  if (!doc) return res.status(404).json({ error: 'ไม่พบคำศัพท์' })
  res.json(doc)
}))

app.delete('/api/admin/words/:id', auth, adminOnly, wrap(async (req, res) => {
  const id = String(req.params.id)
  if (!mongoose.isValidObjectId(id)) return res.status(404).json({ error: 'ไม่พบคำศัพท์' })
  await deleteWords({ _id: id })
  res.json({ ok: true })
}))

app.get('/api/decks/:id/words', auth, wrap(async (req, res) => {
  if (!mongoose.isValidObjectId(String(req.params.id))) return res.json([])
  res.json(await Word.find({ deck_id: String(req.params.id) }))
}))

app.post('/api/cards/query', auth, wrap(async (req, res) => {
  const ids = (Array.isArray(req.body?.wordIds) ? req.body.wordIds : []).filter(mongoose.isValidObjectId)
  res.json(await UserCard.find({ user_id: req.userId, word_id: { $in: ids } }))
}))

app.get('/api/cards/due-count', auth, wrap(async (req, res) => {
  res.json({ count: await UserCard.countDocuments({ user_id: req.userId, due: { $lte: new Date() } }) })
}))

app.put('/api/cards/:wordId', auth, wrap(async (req, res) => {
  const wordId = String(req.params.wordId)
  const b = req.body ?? {}
  if (!mongoose.isValidObjectId(wordId) || ![1, 2, 3, 4].includes(b.rating))
    return res.status(400).json({ error: 'ข้อมูลไม่ถูกต้อง' })
  const card = {
    due: new Date(b.due), stability: b.stability, difficulty: b.difficulty,
    elapsed_days: b.elapsed_days, scheduled_days: b.scheduled_days, learning_steps: b.learning_steps,
    reps: b.reps, lapses: b.lapses, state: b.state, last_review: b.last_review ? new Date(b.last_review) : null,
  }
  await UserCard.updateOne({ user_id: req.userId, word_id: wordId }, { $set: card }, { upsert: true })
  await ReviewLog.create({ user_id: req.userId, word_id: wordId, rating: b.rating })
  res.json({ ok: true, reward: await award(req.userId, { type: 'review', rating: b.rating }) })
}))

app.get('/api/lessons', auth, wrap(async (req, res) => {
  const level = typeof req.query.level === 'string' ? req.query.level : undefined
  const rank = (l: string) => ['LIFE', 'FOUND', 'HSK1', 'HSK2', 'HSK3', 'HSK4', 'HSK5'].indexOf(l)
  const lessons = (await Lesson.find(level ? { level } : {})).sort((a, b) => rank(a.level) - rank(b.level) || a.order - b.order)
  const done = new Set((await getProgress(req.userId)).completedLessons)
  // Lessons unlock one after another inside each level; the first lesson of every level is always open.
  const prevDone = new Map<string, boolean>()
  res.json(lessons.map((l) => {
    const unlocked = !prevDone.has(l.level) || prevDone.get(l.level) === true
    const isDone = done.has(l.id)
    prevDone.set(l.level, isDone)
    return {
      id: l.id, level: l.level, order: l.order, kind: l.kind ?? 'lesson', title_zh: l.title_zh, title_th: l.title_th,
      summary_th: l.summary_th, lineCount: l.lines.length, vocabCount: l.vocab.length, grammarCount: l.grammar.length,
      done: isDone, locked: !unlocked && !isDone,
    }
  }))
}))

app.get('/api/lessons/:id', auth, wrap(async (req, res) => {
  const id = String(req.params.id)
  const l = mongoose.isValidObjectId(id) ? await Lesson.findById(id) : null
  if (!l) return res.status(404).json({ error: 'ไม่พบบทเรียน' })
  const words = await Word.find({ hanzi: { $in: l.vocab } }).select('hanzi pinyin meaning_th example_zh example_th')
  const seen = new Set<string>()
  const vocab = words.filter((w) => (seen.has(w.hanzi) ? false : (seen.add(w.hanzi), true)))
    .map((w) => ({ hanzi: w.hanzi, pinyin: w.pinyin, meaning_th: w.meaning_th, example_zh: w.example_zh, example_th: w.example_th }))
  res.json({ ...l.toJSON(), vocab })
}))

app.post('/api/me/activity', auth, wrap(async (req, res) => {
  const { type, score, total, game, lessonId } = req.body ?? {}
  if (!['quiz', 'game', 'lesson'].includes(type)) return res.status(400).json({ error: 'ประเภทกิจกรรมไม่ถูกต้อง' })
  if (type === 'lesson' && !(mongoose.isValidObjectId(lessonId) && (await Lesson.exists({ _id: lessonId }))))
    return res.status(404).json({ error: 'ไม่พบบทเรียน' })
  res.json(await award(req.userId, { type, score, total, game, lessonId }))
}))

app.patch('/api/me/goal', auth, wrap(async (req, res) => {
  const goal = Number(req.body?.dailyGoal)
  if (!Number.isInteger(goal) || goal < 5 || goal > 200) return res.status(400).json({ error: 'เป้าหมายต้องอยู่ระหว่าง 5-200 การ์ด' })
  const p = await getProgress(req.userId)
  p.dailyGoal = goal
  await p.save()
  res.json({ dailyGoal: goal })
}))

app.get('/api/me/dashboard', auth, wrap(async (req, res) => {
  const uid = new mongoose.Types.ObjectId(req.userId)
  const p = await getProgress(req.userId)
  const today = bangkokDate()
  const from = new Date(Date.now() - 6 * 86_400_000 - 86_400_000) // slack for timezone edge
  const [logs, decks, wordCounts, cardCounts] = await Promise.all([
    ReviewLog.find({ user_id: uid, reviewed_at: { $gte: from } }).select('reviewed_at'),
    Deck.find({ key: { $exists: true } }).sort({ level: 1 }),
    Word.aggregate([{ $group: { _id: '$deck_id', n: { $sum: 1 } } }]),
    UserCard.aggregate([
      { $match: { user_id: uid } },
      { $lookup: { from: 'words', localField: 'word_id', foreignField: '_id', as: 'w' } },
      { $unwind: '$w' },
      { $group: { _id: '$w.deck_id', n: { $sum: 1 } } },
    ]),
  ])
  const perDay = new Map<string, number>()
  for (const l of logs) { const d = bangkokDate(l.reviewed_at); perDay.set(d, (perDay.get(d) ?? 0) + 1) }
  const last7 = Array.from({ length: 7 }, (_, i) => {
    const date = bangkokDate(new Date(Date.now() - (6 - i) * 86_400_000))
    return { date, count: perDay.get(date) ?? 0 }
  })
  const total = new Map(wordCounts.map((c) => [String(c._id), c.n as number]))
  const learned = new Map(cardCounts.map((c) => [String(c._id), c.n as number]))
  const lv = levelFor(p.xp)
  res.json({
    progress: {
      xp: p.xp, level: lv, levelStartXp: xpForLevel(lv), nextLevelXp: xpForLevel(lv + 1),
      streak: p.lastActiveDate === today || p.lastActiveDate === bangkokDate(new Date(Date.now() - 86_400_000)) ? p.streak : 0,
      bestStreak: p.bestStreak, dailyGoal: p.dailyGoal, counters: p.counters,
    },
    today: perDay.get(today) ?? 0,
    last7,
    levels: decks.map((d) => ({ level: d.level, deckId: d.id, title: d.title, total: total.get(d.id) ?? 0, learned: learned.get(d.id) ?? 0 })),
    achievements: p.achievements,
    catalog: ACHIEVEMENTS.map(({ key, title, desc, icon }) => ({ key, title, desc, icon })),
  })
}))

// Serve the built frontend (npm run build) with SPA fallback, so one process runs the whole app
const dist = path.resolve(import.meta.dirname, '../dist')
if (fs.existsSync(dist)) {
  app.use(express.static(dist))
  app.use((req, res, next) => (req.method === 'GET' && !req.path.startsWith('/api') ? res.sendFile(path.join(dist, 'index.html')) : next()))
}

app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error(err)
  res.status(500).json({ error: 'เกิดข้อผิดพลาดที่เซิร์ฟเวอร์' })
})

await mongoose.connect(MONGODB_URI, { dbName: MONGODB_DB })
console.log(`MongoDB connected (db: ${MONGODB_DB})`)
await Promise.all([User.init(), UserCard.init(), ReviewLog.init()])
await seedContent()
await ensureAdmin()
app.listen(Number(PORT), () => console.log(`API on http://localhost:${PORT}`))
