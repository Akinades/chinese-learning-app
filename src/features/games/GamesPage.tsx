import { Link } from 'react-router-dom'
import { ArrowRight, Gamepad2, Headphones, Layers, ListOrdered, type LucideIcon } from 'lucide-react'
import PageHeader from '../../components/PageHeader'

const GAMES: { to: string; zh: string; title: string; desc: string; color: string; icon: LucideIcon }[] = [
  { to: '/games/match', zh: '配对', title: 'จับคู่คำศัพท์', desc: 'จับคู่ตัวอักษรจีนกับความหมายไทย แข่งกับเวลา', color: 'from-[#c4262f] to-[#7d1620]', icon: Layers },
  { to: '/games/listen', zh: '听力', title: 'ฟังแล้วเลือก', desc: 'ฟังเสียงแล้วเลือกตัวอักษรที่ได้ยิน ฝึกหู', color: 'from-stone-700 to-ink', icon: Headphones },
  { to: '/games/sentence', zh: '排句', title: 'เรียงประโยค', desc: 'เรียงคำเป็นประโยคจากบทสนทนา ฝึกลำดับคำ', color: 'from-gold to-amber-700', icon: ListOrdered },
]

export default function GamesPage() {
  return (
    <div className="space-y-6">
      <PageHeader icon={Gamepad2} title="เกมฝึกภาษา" zh="游戏" subtitle="เล่นเพื่อสะสม XP รักษา streak และปลดล็อกตราความสำเร็จ" />
      <div className="stagger grid gap-5 sm:grid-cols-3">
        {GAMES.map((g) => (
          <Link key={g.to} to={g.to} className="card-frame group flex flex-col overflow-hidden transition duration-300 hover:-translate-y-1.5 hover:shadow-xl">
            <div className={`relative flex h-36 items-center justify-center overflow-hidden bg-gradient-to-br ${g.color}`}>
              <span aria-hidden className="absolute -right-3 -top-4 select-none font-brush text-[8rem] leading-none text-white/15">{g.zh[0]}</span>
              <span className="relative flex h-16 w-16 items-center justify-center rounded-2xl bg-white/20 text-white ring-1 ring-white/40 transition group-hover:scale-110"><g.icon size={32} /></span>
            </div>
            <div className="flex flex-1 flex-col gap-3 p-5">
              <div>
                <h2 className="font-hanzi text-xl font-bold">{g.title}</h2>
                <p className="mt-1 text-sm text-ink/60">{g.desc}</p>
              </div>
              <span className="mt-auto inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-br from-vermilion to-vermilion-dark px-4 py-2.5 font-semibold text-white shadow-md shadow-vermilion/25 transition group-hover:shadow-lg">เล่นเลย<ArrowRight size={18} className="transition group-hover:translate-x-1" /></span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}
