import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { api, type Dashboard } from '../../lib/api'
import Loading from '../../components/Loading'

function Badge({ icon, title, desc, at }: { icon: string; title: string; desc: string; at?: string }) {
  const [wiggle, setWiggle] = useState(false)
  return (
    <div onClick={() => { if (!at) { setWiggle(true); setTimeout(() => setWiggle(false), 500) } }}
      className={`card-frame flex items-center gap-4 p-4 ${at ? '' : 'cursor-pointer opacity-60 grayscale'} ${wiggle ? 'animate-wiggle' : ''}`}>
      <div className={`${at ? 'shine' : ''} flex h-14 w-14 shrink-0 items-center justify-center rounded-full border-2 font-brush text-3xl ${at ? 'border-gold bg-vermilion text-gold-light' : 'border-ink/20 bg-paper-dark text-ink/40'}`}>
        {at ? icon : '🔒'}
      </div>
      <div>
        <h2 className="font-hanzi font-bold">{title}</h2>
        <p className="text-sm text-ink/60">{desc}</p>
        {at && <p className="text-xs text-gold">ปลดล็อกเมื่อ {new Date(at).toLocaleDateString('th-TH')}</p>}
      </div>
    </div>
  )
}

export default function AchievementsPage() {
  const { data, isLoading } = useQuery({ queryKey: ['dashboard'], queryFn: () => api<Dashboard>('/api/me/dashboard') })
  if (isLoading || !data) return <Loading />
  const got = new Map(data.achievements.map((a) => [a.key, a.at]))

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between">
        <h1 className="font-hanzi text-3xl font-bold">ตราความสำเร็จ <span className="text-gold">成就</span></h1>
        <p className="text-ink/60">{got.size} / {data.catalog.length}</p>
      </div>
      <div className="stagger grid gap-4 sm:grid-cols-2 md:grid-cols-3">
        {data.catalog.map((c) => <Badge key={c.key} icon={c.icon} title={c.title} desc={c.desc} at={got.get(c.key)} />)}
      </div>
    </div>
  )
}
