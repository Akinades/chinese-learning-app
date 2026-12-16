// Remembers which step of a lesson the learner reached, per user, in this browser.
const key = (uid: string, lessonId: string) => `lesson-step:${uid}:${lessonId}`
const uidOf = () => { try { return JSON.parse(localStorage.getItem('user') ?? 'null')?.id ?? JSON.parse(localStorage.getItem('user') ?? 'null')?.email ?? 'anon' } catch { return 'anon' } }

export function getStep(lessonId: string): number {
  const n = Number(localStorage.getItem(key(uidOf(), lessonId)))
  return Number.isInteger(n) && n > 0 ? n : 0
}
export function saveStep(lessonId: string, step: number) {
  if (step > 0) localStorage.setItem(key(uidOf(), lessonId), String(step))
  else localStorage.removeItem(key(uidOf(), lessonId))
}
export function clearStep(lessonId: string) { localStorage.removeItem(key(uidOf(), lessonId)) }
