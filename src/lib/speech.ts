// Chinese text-to-speech via the browser's Web Speech API (no audio files / API keys).
const supported = typeof window !== 'undefined' && 'speechSynthesis' in window
let voice: SpeechSynthesisVoice | null = null
let ready: Promise<void> | null = null

function pickVoice() {
  const voices = speechSynthesis.getVoices().filter((v) => /^zh/i.test(v.lang) || /chinese|中文|普通话/i.test(v.name))
  const score = (v: SpeechSynthesisVoice) =>
    (/zh[-_]CN/i.test(v.lang) ? 4 : 0) + (/google|natural|xiaoxiao|yunxi|huihui/i.test(v.name) ? 2 : 0) + (v.localService ? 0 : 1)
  voice = voices.sort((a, b) => score(b) - score(a))[0] ?? null
}

function load(): Promise<void> {
  if (!supported) return Promise.resolve()
  ready ??= new Promise((resolve) => {
    pickVoice()
    if (voice) return resolve()
    const done = () => { pickVoice(); resolve() }
    speechSynthesis.addEventListener('voiceschanged', done, { once: true })
    setTimeout(done, 1500) // some browsers never fire the event
  })
  return ready
}

export const speechSupported = supported
export async function hasChineseVoice(): Promise<boolean> {
  await load()
  return !!voice
}

let seq = 0
/** Speaks Chinese text. Resolves when finished (or cancelled). Resolves false if no voice is available. */
export async function speak(text: string, opts: { rate?: number } = {}): Promise<boolean> {
  if (!supported) return false
  await load()
  if (!voice) return false
  const id = ++seq
  speechSynthesis.cancel()
  return new Promise((resolve) => {
    const u = new SpeechSynthesisUtterance(text)
    u.voice = voice
    u.lang = voice!.lang || 'zh-CN'
    u.rate = opts.rate ?? 0.9
    u.onend = () => resolve(id === seq)
    u.onerror = () => resolve(false)
    speechSynthesis.speak(u)
  })
}

export function stopSpeaking() {
  seq++
  if (supported) speechSynthesis.cancel()
}

/** Speaks lines one after another; stops when a newer speak/stop call happens. */
export async function speakSequence(lines: string[], opts: { rate?: number; onLine?: (i: number) => void; gapMs?: number } = {}) {
  for (let i = 0; i < lines.length; i++) {
    opts.onLine?.(i)
    const mine = seq + 1
    const ok = await speak(lines[i], { rate: opts.rate })
    if (!ok || seq !== mine) break
    await new Promise((r) => setTimeout(r, opts.gapMs ?? 350))
  }
  opts.onLine?.(-1)
}
