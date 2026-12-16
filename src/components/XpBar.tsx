export default function XpBar({ xp, from, to }: { xp: number; from: number; to: number }) {
  const pct = Math.min(100, Math.max(0, ((xp - from) / Math.max(1, to - from)) * 100))
  return (
    <div className="h-2.5 overflow-hidden rounded-full bg-paper-dark">
      <div className="h-full rounded-full bg-gradient-to-r from-gold to-vermilion transition-all duration-700" style={{ width: `${pct}%` }} />
    </div>
  )
}
