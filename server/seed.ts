import { Deck, Lesson, Word } from './models.js'
import type { LevelContent } from './content/types.js'
import hsk1 from './content/hsk1.js'
import hsk2 from './content/hsk2.js'
import hsk3 from './content/hsk3.js'
import hsk4 from './content/hsk4.js'
import hsk5 from './content/hsk5.js'

import life from './content/life.js'
import foundation from './content/foundation.js'
import g1 from './content/grammar-hsk1.js'
import g2 from './content/grammar-hsk2.js'
import g3 from './content/grammar-hsk3.js'
import g4 from './content/grammar-hsk4.js'
import g5 from './content/grammar-hsk5.js'

const GRAMMAR: Record<string, Record<number, unknown[]>> = { HSK1: g1, HSK2: g2, HSK3: g3, HSK4: g4, HSK5: g5 }
const LEVELS: LevelContent[] = [life, hsk1, hsk2, hsk3, hsk4, hsk5]

/**
 * Idempotent: creates missing decks, inserts only words/lessons that don't exist yet.
 * Never deletes or overwrites anything (admin edits are preserved).
 */
export async function seedContent() {
  let addedWords = 0
  let addedLessons = 0
  for (const c of LEVELS) {
    // Match by key, else adopt the legacy deck of the same level that had no key, else create.
    let deck = await Deck.findOne({ key: c.key })
    if (!deck) deck = await Deck.findOneAndUpdate({ level: c.level, key: { $exists: false } }, { key: c.key }, { new: true })
    if (!deck) deck = await Deck.create({ title: c.title, description: c.description, level: c.level, key: c.key })

    const existing = new Set((await Word.find({ deck_id: deck._id }).select('hanzi')).map((w) => w.hanzi))
    const fresh = c.words.filter((w) => !existing.has(w.hanzi))
    if (fresh.length) await Word.insertMany(fresh.map((w) => ({ ...w, deck_id: deck._id })))
    addedWords += fresh.length

    for (const l of c.lessons) {
      const res = await Lesson.updateOne({ level: c.level, order: l.order }, { $setOnInsert: { ...l, level: c.level, kind: 'lesson' } }, { upsert: true })
      if (res.upsertedCount) addedLessons++
      const g = GRAMMAR[c.level]?.[l.order]
      if (g) await Lesson.updateOne({ level: c.level, order: l.order, 'grammar.0': { $exists: false } }, { $set: { grammar: g, kind: 'lesson' } })
    }
  }
  for (const f of foundation) {
    const res = await Lesson.updateOne({ level: 'FOUND', order: f.order }, { $setOnInsert: { ...f, level: 'FOUND', kind: 'foundation', lines: [], vocab: [], grammar: [] } }, { upsert: true })
    if (res.upsertedCount) addedLessons++
  }
  if (addedWords || addedLessons) console.log(`Seeded content: +${addedWords} words, +${addedLessons} lessons`)
}
