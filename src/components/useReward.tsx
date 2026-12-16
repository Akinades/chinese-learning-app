import { createContext, useCallback, useContext, useState, type ReactNode } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import type { Dashboard, Reward } from '../lib/api'
import Confetti from './Confetti'
import { useToast } from './Toast'
import { useMascot } from './MascotDock'

type Ctx = (r: Reward | undefined, catalog?: Dashboard['catalog']) => void
const RewardCtx = createContext<Ctx>(() => {})

const TITLES: Record<string, string> = {
  first_review: 'ก้าวแรก', reviews_100: 'ร้อยการ์ด', reviews_500: 'ขยันหมั่นเพียร', streak_3: 'ไฟเริ่มติด', streak_7: 'หนึ่งสัปดาห์',
  streak_30: 'หนึ่งเดือนเต็ม', perfect_quiz: 'เต็มสิบ', first_game: 'นักเล่นเกม', lessons_5: 'นักเรียนบทสนทนา',
  level_5: 'เลเวล 5', level_10: 'เลเวล 10', hsk1_learner: 'นักเรียน HSK 1',
}

/** Shows XP / level-up / achievement feedback after the server returns a reward. */
export function RewardProvider({ children }: { children: ReactNode }) {
  const toast = useToast()
  const mascot = useMascot()
  const qc = useQueryClient()
  const [burst, setBurst] = useState(0)

  const show = useCallback<Ctx>((r) => {
    if (!r) return
    qc.invalidateQueries({ queryKey: ['dashboard'] })
    qc.invalidateQueries({ queryKey: ['dueCount'] })
    if (r.xpGained > 0) toast(`+${r.xpGained} XP`)
    if (r.leveledUp) { toast(`🎉 เลเวลอัป! ตอนนี้เลเวล ${r.level}`); setBurst((n) => n + 1); mascot(`เลเวลอัปแล้ว! ตอนนี้เลเวล ${r.level} เก่งมากเลย!`, 'cheer', 5000) }
    for (const k of r.unlocked) { toast(`🏅 ปลดล็อกตรา: ${TITLES[k] ?? k}`); setBurst((n) => n + 1); if (!r.leveledUp) mascot(`ได้ตราใหม่: ${TITLES[k] ?? k} 🏅`, 'cheer', 5000) }
    if (r.streakIncreased && r.streak > 1) { toast(`🔥 เรียนต่อเนื่อง ${r.streak} วัน`); if (!r.leveledUp && r.unlocked.length === 0) mascot(`เรียนต่อเนื่อง ${r.streak} วันแล้ว สุดยอด!`, 'happy') }
  }, [qc, toast, mascot])

  return (
    <RewardCtx.Provider value={show}>
      {children}
      {burst > 0 && <Confetti key={burst} onDone={() => {}} />}
    </RewardCtx.Provider>
  )
}

export const useReward = () => useContext(RewardCtx)
