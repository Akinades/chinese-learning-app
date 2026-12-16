import { pinyin } from 'pinyin-pro'

const cache = new Map<string, string>()
/** Pinyin with tone marks for a Chinese word/phrase, e.g. 你好 → "nǐ hǎo". */
export function py(text: string): string {
  let v = cache.get(text)
  if (v === undefined) {
    v = pinyin(text, { toneType: 'symbol' })
    cache.set(text, v)
  }
  return v
}
