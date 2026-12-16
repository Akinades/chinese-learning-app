import 'dotenv/config'
import express, { type NextFunction, type Request, type Response } from 'express'
import cors from 'cors'
import helmet from 'helmet'
import { rateLimit } from 'express-rate-limit'
import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { Deck, Lesson, RefreshToken, ReviewLog, User, UserCard, Word } from './models.js'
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

const PROD = process.env.NODE_ENV === 'production'
const ACCESS_TTL = '15m'
const REFRESH_DAYS = 30
const RT_COOKIE = 'rt'

const app = express()
app.set('trust proxy', 1) // behind Render's proxy: use the real client IP for rate limiting
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
      fontSrc: ["'self'", 'https://fonts.gstatic.com'],
      imgSrc: ["'self'", 'data:'],
      connectSrc: ["'self'"],
      objectSrc: ["'none'"],
      frameAncestors: ["'none'"],
    },
  },
}))
// Same-origin by default (the server also serves the frontend). Set CORS_ORIGIN=https://a.com,https://b.com to allow others.
const origins = (process.env.CORS_ORIGIN ?? '').split(',').map((o) => o.trim()).filter(Boolean)
if (origins.length) app.use(cors({ origin: origins, credentials: true }))
app.use(express.json({ limit: '100kb' }))

const limiter = (windowMs: number, max: number, msg: string) =>
  rateLimit({ windowMs, limit: max, standardHeaders: 'draft-7', legacyHeaders: false, message: { error: msg } })
const loginLimit = rateLimit({ windowMs: 15 * 60_000, limit: 10, skipSuccessfulRequests: true, standardHeaders: 'draft-7', legacyHeaders: false, message: { error: 'ลองเข้าสู่ระบบผิดบ่อยเกินไป กรุณารอ 15 นาทีแล้วลองใหม่' } })
const signupLimit = limiter(60 * 60_000, 10, 'สมัครสมาชิกบ่อยเกินไป กรุณาลองใหม่ภายหลัง')
const refreshLimit = limiter(15 * 60_000, 60, 'คำขอบ่อยเกินไป')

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

const publicSession = (u: { id: string; email: string; name?: string | null; role?: string | null }) =>
  ({ id: u.id, email: u.email, name: u.name ?? '', role: u.role ?? 'user' })

const accessToken = (u: { id: string; email: string }) => jwt.sign({ userId: u.id, email: u.email }, JWT_SECRET!, { expiresIn: ACCESS_TTL })
const sha256 = (v: string) => crypto.createHash('sha256').update(v).digest('hex')

function readCookie(req: Request, name: string) {
  const m = (req.headers.cookie ?? '').split(';').map((c) => c.trim()).find((c) => c.startsWith(name + '='))
  return m ? decodeURIComponent(m.slice(name.length + 1)) : undefined
}
const cookieOpts = { httpOnly: true, sameSite: 'lax' as const, secure: PROD, path: '/api/auth' }

/** Creates a refresh token (stored only as a hash), sets it as an httpOnly cookie. */
async function issueRefresh(res: Response, userId: string) {
  const raw = crypto.randomBytes(48).toString('base64url')
  const expiresAt = new Date(Date.now() + REFRESH_DAYS * 86_400_000)
  await RefreshToken.create({ user_id: userId, tokenHash: sha256(raw), expiresAt })
  res.cookie(RT_COOKIE, raw, { ...cookieOpts, maxAge: REFRESH_DAYS * 86_400_000 })
}
const revokeAll = (userId: string) => RefreshToken.deleteMany({ user_id: userId })

async function sign(res: Response, u: { id: string; email: string; name?: string | null; role?: string | null }) {
  await issueRefresh(res, u.id)
  return { token: accessToken(u), user: publicSession(u) }
}

const strongPassword = (p: unknown): p is string => typeof p === 'string' && p.length >= 8 && /[A-Za-z\u0E00-\u0E7F]/.test(p) && /\d/.test(p)
const WEAK = 'รหัสผ่านต้องมีอย่างน้อย 8 ตัว และมีทั้งตัวอักษรและตัวเลข'
const DUMMY_HASH = bcrypt.hashSync('not-a-real-password', 10) // so unknown users cost the same time as wrong passwords

app.post('/api/auth/signup', signupLimit, wrap(async (req, res) => {
  const { email, password, name } = req.body ?? {}
  if (typeof name !== 'string' || name.trim().length < 2 || name.trim().length > 40) return res.status(400).json({ error: 'ชื่อผู้ใช้ต้องมี 2-40 ตัวอักษร' })
  if (typeof email !== 'string' || !email.includes('@')) return res.status(400).json({ error: 'อีเมลไม่ถูกต้อง' })
  if (!strongPassword(password)) return res.status(400).json({ error: WEAK })
  if (await User.exists({ email: email.toLowerCase().trim() })) return res.status(409).json({ error: 'อีเมลนี้ถูกใช้แล้ว' })
  const u = await User.create({ email, name: name.trim(), passwordHash: await bcrypt.hash(password, 10) })
  res.status(201).json(await sign(res, u))
}))

app.post('/api/auth/login', loginLimit, wrap(async (req, res) => {
  const { email, password } = req.body ?? {}
  const u = typeof email === 'string' ? await User.findOne({ email: email.toLowerCase().trim() }) : null
  const ok = await bcrypt.compare(typeof password === 'string' ? password : '', u?.passwordHash ?? DUMMY_HASH)
  if (!u || !ok) return res.status(401).json({ error: 'อีเมลหรือรหัสผ่านไม่ถูกต้อง' })
  res.json(await sign(res, u))
}))

// Exchange the refresh cookie for a new access token; the refresh token is rotated on every use.
app.post('/api/auth/refresh', refreshLimit, wrap(async (req, res) => {
  const raw = readCookie(req, RT_COOKIE)
  const clear = () => res.clearCookie(RT_COOKIE, cookieOpts)
  if (!raw) return void res.status(401).json({ error: 'ไม่ได้เข้าสู่ระบบ' })
  const row = await RefreshToken.findOne({ tokenHash: sha256(raw) })
  if (!row || row.expiresAt < new Date()) { clear(); return void res.status(401).json({ error: 'เซสชันหมดอายุ กรุณาเข้าสู่ระบบใหม่' }) }
  if (row.usedAt && Date.now() - row.usedAt.getTime() < 10_000) {
    // two requests raced on the same token (e.g. two tabs): the winner already rotated the cookie, just hand out an access token
    const u = await User.findById(row.user_id)
    if (u) return void res.json({ token: accessToken(u), user: publicSession(u) })
  }
  if (row.usedAt) {
    // A rotated token was presented again (likely stolen): kill every session of this user.
    await revokeAll(String(row.user_id)); clear()
    return void res.status(401).json({ error: 'พบการใช้เซสชันซ้ำ กรุณาเข้าสู่ระบบใหม่' })
  }
  const u = await User.findById(row.user_id)
  if (!u) { clear(); return void res.status(401).json({ error: 'ไม่พบผู้ใช้' }) }
  row.usedAt = new Date()
  await row.save()
  res.json(await sign(res, u))
}))

app.post('/api/auth/logout', wrap(async (req, res) => {
  const raw = readCookie(req, RT_COOKIE)
  if (raw) await RefreshToken.deleteOne({ tokenHash: sha256(raw) })
  res.clearCookie(RT_COOKIE, cookieOpts)
  res.json({ ok: true })
}))

async function adminOnly(req: Request, res: Response, next: NextFunction) {
  try {
    const u = await User.findById((req as AuthedRequest).userId).select('role')
    if (u?.role !== 'admin') return void res.status(403).json({ error: 'เฉพาะผู้ดูแลระบบ' })
    next()
  } catch (e) { next(e) }
}

const publicUser = (u: { id: string; email: string; role?: string | null; createdAt?: Date }) =>
  ({ id: u.id, email: u.email, name: (u as { name?: string | null }).name ?? '', role: u.role ?? 'user', createdAt: u.createdAt })

app.get('/api/admin/users', auth, adminOnly, wrap(async (_req, res) => {
  const users = await User.find().sort({ createdAt: 1 })
  const counts = await UserCard.aggregate([{ $group: { _id: '$user_id', n: { $sum: 1 } } }])
  const byUser = new Map(counts.map((c) => [String(c._id), c.n as number]))
  res.json(users.map((u) => ({ ...publicUser(u), cards: byUser.get(u.id) ?? 0 })))
}))

app.post('/api/admin/users', auth, adminOnly, wrap(async (req, res) => {
  const { email, password, role } = req.body ?? {}
  if (typeof email !== 'string' || email.trim().length < 3) return res.status(400).json({ error: 'ชื่อผู้ใช้/อีเมลไม่ถูกต้อง' })
  if (!strongPassword(password)) return res.status(400).json({ error: WEAK })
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
    if (!strongPassword(password)) return res.status(400).json({ error: WEAK })
    u.passwordHash = await bcrypt.hash(password, 10)
    await revokeAll(u.id)
  }
  await u.save()
  res.json(publicUser(u))
}))

app.delete('/api/admin/users/:id', auth, adminOnly, wrap(async (req, res) => {
  const id = String(req.params.id)
  if (id === req.userId) return res.status(400).json({ error: 'ลบตัวเองไม่ได้' })
  if (!mongoose.isValidObjectId(id)) return res.status(404).json({ error: 'ไม่พบผู้ใช้' })
  await Promise.all([User.deleteOne({ _id: id }), UserCard.deleteMany({ user_id: id }), ReviewLog.deleteMany({ user_id: id }), Progress.deleteMany({ user_id: id }), revokeAll(id)])
  res.json({ ok: true })
}))

/**
 * Vocabulary is unlocked progressively: words of lessons the learner has opened or finished.
 * When every lesson of a level is done, the rest of that level's deck (extra words) opens too.
 */
async function unlockRules(userId: string) {
  const [p, lessons] = await Promise.all([getProgress(userId), Lesson.find({ kind: { $ne: 'foundation' } }).select('level vocab')])
  const done = new Set(p.completedLessons), started = new Set(p.startedLessons)
  const byLevel = new Map<string, { all: boolean; vocab: Set<string> }>()
  for (const l of lessons) {
    const e = byLevel.get(l.level) ?? { all: true, vocab: new Set<string>() }
    if (!done.has(l.id)) e.all = false
    if (done.has(l.id) || started.has(l.id)) for (const v of l.vocab) e.vocab.add(v)
    byLevel.set(l.level, e)
  }
  return (level: string | null | undefined, hanzi: string) => {
    const e = level ? byLevel.get(level) : undefined
    return !e ? true : e.all || e.vocab.has(hanzi) // decks without lessons stay open
  }
}

app.get('/api/decks', auth, wrap(async (req, res) => {
  const [decks, words, isOpen] = await Promise.all([
    Deck.find().sort({ createdAt: 1 }),
    Word.find().select('deck_id hanzi'),
    unlockRules(req.userId),
  ])
  const total = new Map<string, number>(), open = new Map<string, number>()
  const levelOf = new Map(decks.map((d) => [d.id, d.level]))
  for (const w of words) {
    const id = String(w.deck_id)
    total.set(id, (total.get(id) ?? 0) + 1)
    if (isOpen(levelOf.get(id), w.hanzi)) open.set(id, (open.get(id) ?? 0) + 1)
  }
  res.json(decks.map((d) => ({ ...d.toJSON(), wordCount: total.get(d.id) ?? 0, unlockedCount: open.get(d.id) ?? 0 })))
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
  const id = String(req.params.id)
  if (!mongoose.isValidObjectId(id)) return res.json([])
  const [deck, words, isOpen] = await Promise.all([Deck.findById(id), Word.find({ deck_id: id }), unlockRules(req.userId)])
  res.json(words.map((w) => ({ ...w.toJSON(), unlocked: isOpen(deck?.level, w.hanzi) })))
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
  // opening a lesson unlocks its vocabulary for study
  await Progress.updateOne({ user_id: req.userId }, { $addToSet: { startedLessons: id } }, { upsert: true })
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

app.get('/api/me/profile', auth, wrap(async (req, res) => {
  const u = await User.findById(req.userId)
  if (!u) return res.status(404).json({ error: 'ไม่พบผู้ใช้' })
  const p = await getProgress(req.userId)
  // Users active before activeDays existed: fall back to distinct review days
  let activeDays = p.activeDays ?? 0
  if (!activeDays) {
    const days = await ReviewLog.aggregate([{ $match: { user_id: u._id } }, { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$reviewed_at', timezone: 'Asia/Bangkok' } } } }])
    activeDays = days.length
  }
  res.json({ id: u.id, email: u.email, name: u.name ?? '', role: u.role ?? 'user', createdAt: u.createdAt, activeDays })
}))

app.patch('/api/me/profile', auth, wrap(async (req, res) => {
  const u = await User.findById(req.userId)
  if (!u) return res.status(404).json({ error: 'ไม่พบผู้ใช้' })
  const { name } = req.body ?? {}
  if (name !== undefined) {
    if (typeof name !== 'string' || name.trim().length < 2 || name.trim().length > 40) return res.status(400).json({ error: 'ชื่อผู้ใช้ต้องมี 2-40 ตัวอักษร' })
    u.name = name.trim()
  }
  // The login email is fixed: only the display name can be changed here.
  await u.save()
  res.json({ token: accessToken(u), user: publicSession(u) })
}))

app.post('/api/me/password', auth, wrap(async (req, res) => {
  const { current, next } = req.body ?? {}
  const u = await User.findById(req.userId)
  if (!u) return res.status(404).json({ error: 'ไม่พบผู้ใช้' })
  if (typeof current !== 'string' || !(await bcrypt.compare(current, u.passwordHash))) return res.status(400).json({ error: 'รหัสผ่านปัจจุบันไม่ถูกต้อง' })
  if (!strongPassword(next)) return res.status(400).json({ error: WEAK })
  u.passwordHash = await bcrypt.hash(next, 10)
  await u.save()
  // sign out every other device, keep this one logged in with a fresh session
  await revokeAll(u.id)
  res.json(await sign(res, u))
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
await Promise.all([User.init(), UserCard.init(), ReviewLog.init(), RefreshToken.init()])
await seedContent()
await ensureAdmin()
app.listen(Number(PORT), () => console.log(`API on http://localhost:${PORT}`))
