import { Link } from 'react-router-dom'

const GAMES = [
  { to: '/games/match', zh: '配对', title: 'จับคู่คำศัพท์', desc: 'จับคู่ตัวอักษรจีนกับความหมายไทย แข่งกับเวลา', color: 'from-vermilion to-vermilion-dark' },
  { to: '/games/listen', zh: '听力', title: 'ฟังแล้วเลือก', desc: 'ฟังเสียงแล้วเลือกตัวอักษรที่ได้ยิน ฝึกหู', color: 'from-ink to-stone-700' },
  { to: '/games/sentence', zh: '排句子', title: 'เรียงประโยค', desc: 'เรียงคำเป็นประโยคจากบทสนทนา ฝึกลำดับคำ', color: 'from-gold to-amber-700' },
]

export default function GamesPage() {
  return (
    <div className="space-y-6">
      <h1 className="font-hanzi text-3xl font-bold">เกมฝึกภาษา <span className="text-gold">游戏</span></h1>
      <p className="text-ink/60">เล่นเพื่อสะสม XP รักษา streak และปลดล็อกตราความสำเร็จ</p>
      <div className="stagger grid gap-5 sm:grid-cols-3">
        {GAMES.map((g) => (
          <Link key={g.to} to={g.to} className="card-frame group overflow-hidden transition hover:-translate-y-1 hover:shadow-xl">
            <div className={`flex h-32 items-center justify-center bg-gradient-to-br ${g.color} font-brush text-6xl text-white`}>{g.zh}</div>
            <div className="p-4">
              <h2 className="font-hanzi text-lg font-bold group-hover:text-vermilion">{g.title}</h2>
              <p className="text-sm text-ink/60">{g.desc}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}
