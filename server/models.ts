import mongoose, { Schema } from 'mongoose'

const toJSON = {
  virtuals: true,
  versionKey: false,
  transform: (_: unknown, ret: Record<string, unknown>) => {
    ret.id = String(ret._id)
    delete ret._id
    return ret
  },
}

const userSchema = new Schema({
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true },
  name: { type: String, trim: true, maxlength: 40, default: '' },
  role: { type: String, enum: ['user', 'admin'], default: 'user' },
}, { timestamps: true })

const refreshSchema = new Schema({
  user_id: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  tokenHash: { type: String, required: true, unique: true },
  usedAt: Date, // set when rotated; presenting a used token again means theft -> revoke everything
  expiresAt: { type: Date, required: true, index: { expires: 0 } }, // TTL: Mongo removes it after expiry
}, { timestamps: true })

const deckSchema = new Schema({
  title: { type: String, required: true },
  description: String,
  level: String,
  key: { type: String, index: true },
}, { timestamps: true, toJSON })

const wordSchema = new Schema({
  deck_id: { type: Schema.Types.ObjectId, ref: 'Deck', required: true, index: true },
  hanzi: { type: String, required: true },
  pinyin: { type: String, required: true },
  meaning_th: { type: String, required: true },
  example_zh: String,
  example_th: String,
}, { toJSON })

const userCardSchema = new Schema({
  user_id: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  word_id: { type: Schema.Types.ObjectId, ref: 'Word', required: true },
  due: { type: Date, required: true },
  stability: Number,
  difficulty: Number,
  elapsed_days: Number,
  scheduled_days: Number,
  learning_steps: Number,
  reps: Number,
  lapses: Number,
  state: Number,
  last_review: Date,
}, { toJSON })
userCardSchema.index({ user_id: 1, word_id: 1 }, { unique: true })
userCardSchema.index({ user_id: 1, due: 1 })

const reviewLogSchema = new Schema({
  user_id: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  word_id: { type: Schema.Types.ObjectId, ref: 'Word', required: true },
  rating: { type: Number, min: 1, max: 4, required: true },
  reviewed_at: { type: Date, default: Date.now },
})
reviewLogSchema.index({ user_id: 1, reviewed_at: -1 })

const lineSchema = new Schema({
  speaker: String, zh: String, pinyin: String, th: String, tokens: [String],
}, { _id: false })
const lessonSchema = new Schema({
  level: { type: String, required: true, index: true },
  order: { type: Number, required: true },
  kind: { type: String, default: 'lesson' }, // 'lesson' (dialogue-based) | 'foundation' (pinyin/tones/characters)
  title_zh: String, title_th: String, summary_th: String,
  lines: [lineSchema],
  vocab: [String],
  grammar: { type: [Schema.Types.Mixed], default: [] },
  sections: { type: [Schema.Types.Mixed], default: [] }, // foundation lessons
  quiz: { type: [Schema.Types.Mixed], default: [] }, // foundation lessons
}, { toJSON })
lessonSchema.index({ level: 1, order: 1 }, { unique: true })

const progressSchema = new Schema({
  user_id: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  xp: { type: Number, default: 0 },
  streak: { type: Number, default: 0 },
  bestStreak: { type: Number, default: 0 },
  lastActiveDate: { type: String, default: '' }, // YYYY-MM-DD, Asia/Bangkok
  activeDays: { type: Number, default: 0 }, // number of distinct days with any activity
  dailyGoal: { type: Number, default: 20 },
  counters: {
    reviews: { type: Number, default: 0 },
    quizzes: { type: Number, default: 0 },
    perfectQuizzes: { type: Number, default: 0 },
    games: { type: Number, default: 0 },
    lessonsDone: { type: Number, default: 0 },
  },
  completedLessons: { type: [String], default: [] },
  startedLessons: { type: [String], default: [] }, // lessons the learner has opened (their vocab becomes studyable)
  achievements: { type: [{ key: String, at: Date, _id: false }], default: [] },
})

export const User = mongoose.model('User', userSchema)
export const Deck = mongoose.model('Deck', deckSchema)
export const Word = mongoose.model('Word', wordSchema)
export const UserCard = mongoose.model('UserCard', userCardSchema)
export const ReviewLog = mongoose.model('ReviewLog', reviewLogSchema)
export const Lesson = mongoose.model('Lesson', lessonSchema)
export const Progress = mongoose.model('Progress', progressSchema)

export const RefreshToken = mongoose.model('RefreshToken', refreshSchema)
