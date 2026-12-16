import { useState, type FormEvent } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { BookOpen, Lock, CalendarCheck, CalendarDays, Hourglass, Flame, Gamepad2, KeyRound, Layers, PencilLine, Star, Target, Trophy, ClipboardCheck, type LucideIcon } from 'lucide-react'
import { api, setToken, type AuthUser, type Dashboard, type Profile, type Session } from '../../lib/api'
import { useAuth } from '../auth/AuthContext'
import Loading from '../../components/Loading'
import Modal from '../../components/Modal'
import { InkMountains } from '../../components/art'
import Mascot from '../../components/Mascot'
import { Button, Field, Input } from '../../components/ui'
import { useToast } from '../../components/Toast'

const DAY = 86_400_000
const fmtDate = (d: string | Date) => new Date(d).toLocaleDateString('th-TH', { day: 'numeric', month: 'short', year: '2-digit' })

function Badge({ icon, title, desc, at }: { icon: string; title: string; desc: string; at?: string }) {
  const [wiggle, setWiggle] = useState(false)
  return (
    <div onClick={() => { if (!at) { setWiggle(true); setTimeout(() => setWiggle(false), 500) } }}
      title={desc}
      className={`card-frame flex h-44 snap-start flex-col items-center justify-center gap-1.5 p-3 text-center ${at ? '' : 'cursor-pointer opacity-60 grayscale'} ${wiggle ? 'animate-wiggle' : ''}`}>
      <div className={`${at ? 'shine' : ''} flex h-14 w-14 shrink-0 items-center justify-center rounded-full border-2 font-brush text-3xl ${at ? 'border-gold bg-vermilion text-gold-light' : 'border-ink/20 bg-paper-dark text-ink/40'}`}>
        {at ? icon : <Lock size={24} />}
      </div>
      <h3 className="font-hanzi text-sm font-bold leading-tight">{title}</h3>
      <p className="line-clamp-2 text-xs leading-snug text-ink/60">{desc}</p>
      {at && <p className="text-[10px] text-gold">{new Date(at).toLocaleDateString('th-TH')}</p>}
    </div>
  )
}

function Stat({ icon: Icon, label, value, tint }: { icon: LucideIcon; label: string; value: string | number; tint: string }) {
  return (
    <div className="card-frame p-4 text-center">
      <span className={`mx-auto mb-1 flex h-10 w-10 items-center justify-center rounded-full ${tint}`}><Icon size={22} strokeWidth={2.2} /></span>
      <div className="font-hanzi text-2xl font-black">{value}</div>
      <div className="text-xs text-ink/60">{label}</div>
    </div>
  )
}

export default function ProfilePage() {
  const { user, updateUser } = useAuth()
  const toast = useToast()
  const qc = useQueryClient()
  const { data: profile } = useQuery({ queryKey: ['profile'], queryFn: () => api<Profile>('/api/me/profile') })
  const { data: dash } = useQuery({ queryKey: ['dashboard'], queryFn: () => api<Dashboard>('/api/me/dashboard') })

  const [editOpen, setEditOpen] = useState(false)
  const [name, setName] = useState('')
  const [username, setUsername] = useState('')
  const [pwOpen, setPwOpen] = useState(false)
  const [cur, setCur] = useState('')
  const [pw1, setPw1] = useState('')
  const [pw2, setPw2] = useState('')

  const save = useMutation({
    mutationFn: () => api<Session>('/api/me/profile', { method: 'PATCH', body: { name, email: username } }),
    onSuccess: (s) => {
      updateUser(s.user as AuthUser)
      qc.invalidateQueries({ queryKey: ['profile'] })
      setToken(s.token)
      toast('บันทึกโปรไฟล์แล้ว'); setEditOpen(false)
    },
    onError: (e: Error) => toast(e.message, 'error'),
  })
  const changePw = useMutation({
    mutationFn: () => api<Session>('/api/me/password', { method: 'POST', body: { current: cur, next: pw1 } }),
    onSuccess: (s) => { setToken(s.token); toast('เปลี่ยนรหัสผ่านแล้ว (อุปกรณ์อื่นจะถูกออกจากระบบ)'); setPwOpen(false) },
    onError: (e: Error) => toast(e.message, 'error'),
  })

  if (!profile || !dash) return <Loading />

  const joined = new Date(profile.createdAt)
  const daysSince = Math.max(1, Math.floor((Date.now() - joined.getTime()) / DAY) + 1)
  const got = new Map(dash.achievements.map((a) => [a.key, a.at]))
  const p = dash.progress
  const shown = profile.name || profile.email

  function openEdit() { setName(profile!.name); setUsername(profile!.email); setEditOpen(true) }
  function openPw() { setCur(''); setPw1(''); setPw2(''); setPwOpen(true) }
  function onSave(e: FormEvent) { e.preventDefault(); save.mutate() }
  function onPw(e: FormEvent) {
    e.preventDefault()
    if (pw1 !== pw2) return toast('รหัสผ่านใหม่ทั้งสองช่องไม่ตรงกัน', 'error')
    changePw.mutate()
  }

  return (
    <div className="stagger space-y-6">
      <section className="card-frame overflow-hidden !p-0">
        <div className="relative h-28 bg-vermilion sm:h-32">
          <InkMountains className="pointer-events-none absolute inset-x-0 bottom-0 h-full w-full opacity-70" />
          <Mascot mood="happy" size={64} className="absolute bottom-1 right-4 z-10" />
        </div>
        <div className="relative z-10 -mt-12 flex flex-col items-center px-5 pb-6 text-center sm:-mt-14">
          <div className="relative z-10 flex h-24 w-24 items-center justify-center rounded-full border-4 border-white bg-vermilion text-4xl font-bold uppercase text-white shadow-lg ring-2 ring-gold sm:h-28 sm:w-28 sm:text-5xl">{shown[0]}</div>
          <h1 className="mt-3 max-w-full break-words font-hanzi text-2xl font-bold tracking-tight sm:text-3xl">{shown}</h1>
          {profile.name && <p className="max-w-full break-all text-sm text-ink/50">@{profile.email}</p>}
          <div className="mt-3 flex flex-wrap items-center justify-center gap-2 text-xs font-semibold">
            <span className="rounded-full bg-vermilion/10 px-3 py-1 text-vermilion">{profile.role === 'admin' ? 'ผู้ดูแลระบบ' : 'ผู้เรียน'}</span>
            <span className="rounded-full bg-gold-light/60 px-3 py-1 text-ink/80">เลเวล {p.level}</span>
            <span className="rounded-full bg-paper-dark px-3 py-1 text-ink/70">{p.xp} XP</span>
          </div>
          <div className="mt-5 grid w-full max-w-sm grid-cols-2 gap-3">
            <Button onClick={openEdit} className="justify-center"><PencilLine size={16} className="mr-1.5 inline" />แก้ไขโปรไฟล์</Button>
            <Button variant="ghost" onClick={openPw} className="justify-center"><KeyRound size={16} className="mr-1.5 inline" />รหัสผ่าน</Button>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-3 gap-3">
        <div className="card-frame p-3 text-center sm:p-4"><CalendarDays size={18} className="mx-auto text-vermilion" /><p className="mt-1 text-[11px] text-ink/55 sm:text-sm">เริ่มใช้งาน</p><p className="font-hanzi text-sm font-bold leading-tight sm:text-lg">{fmtDate(joined)}</p></div>
        <div className="card-frame p-3 text-center sm:p-4"><Hourglass size={18} className="mx-auto text-vermilion" /><p className="mt-1 text-[11px] text-ink/55 sm:text-sm">ใช้มาแล้ว</p><p className="font-hanzi text-sm font-bold leading-tight sm:text-lg">{daysSince} วัน</p></div>
        <div className="card-frame p-3 text-center sm:p-4"><CalendarCheck size={18} className="mx-auto text-vermilion" /><p className="mt-1 text-[11px] text-ink/55 sm:text-sm">เข้าเรียนจริง</p><p className="font-hanzi text-sm font-bold leading-tight sm:text-lg">{profile.activeDays} วัน</p></div>
      </section>

      <section>
        <h2 className="mb-3 font-hanzi text-xl font-bold">สถิติการเรียน <span className="text-gold">统计</span></h2>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <Stat icon={Star} tint="bg-amber-100 text-amber-600" label="XP รวม" value={p.xp} />
          <Stat icon={Flame} tint="bg-orange-100 text-orange-600" label="ต่อเนื่องตอนนี้ (วัน)" value={p.streak} />
          <Stat icon={Trophy} tint="bg-yellow-100 text-yellow-700" label="ต่อเนื่องดีที่สุด (วัน)" value={p.bestStreak} />
          <Stat icon={BookOpen} tint="bg-sky-100 text-sky-600" label="บทเรียนที่ผ่าน" value={p.counters.lessonsDone} />
          <Stat icon={Layers} tint="bg-violet-100 text-violet-600" label="ทบทวนการ์ด (ครั้ง)" value={p.counters.reviews} />
          <Stat icon={ClipboardCheck} tint="bg-emerald-100 text-emerald-600" label="ทำแบบทดสอบ" value={p.counters.quizzes} />
          <Stat icon={Target} tint="bg-rose-100 text-rose-600" label="ได้เต็มในแบบทดสอบ" value={p.counters.perfectQuizzes} />
          <Stat icon={Gamepad2} tint="bg-indigo-100 text-indigo-600" label="เล่นเกม" value={p.counters.games} />
        </div>
      </section>

      <section>
        <div className="mb-3 flex items-end justify-between">
          <h2 className="font-hanzi text-xl font-bold">ตราความสำเร็จ <span className="text-gold">成就</span></h2>
          <p className="text-ink/60">{got.size} / {dash.catalog.length}</p>
        </div>
        <div className="no-scrollbar -mx-4 grid scroll-px-4 snap-x auto-cols-[10rem] grid-flow-col grid-rows-2 gap-3 overflow-x-auto px-4 pb-3 sm:mx-0 sm:auto-cols-auto sm:grid-flow-row sm:grid-rows-none sm:grid-cols-3 sm:overflow-visible sm:px-0 md:grid-cols-4">
          {[...dash.catalog].sort((x, y) => Number(got.has(y.key)) - Number(got.has(x.key))).map((c) => <Badge key={c.key} icon={c.icon} title={c.title} desc={c.desc} at={got.get(c.key)} />)}
        </div>
      </section>

      <Modal open={editOpen} title="แก้ไขโปรไฟล์" onClose={() => setEditOpen(false)}
        footer={<><Button variant="ghost" type="button" onClick={() => setEditOpen(false)}>ยกเลิก</Button><Button type="submit" form="profile-form" disabled={save.isPending}>บันทึก</Button></>}>
        <form id="profile-form" onSubmit={onSave} className="space-y-4">
          <Field label="ชื่อที่แสดง"><Input value={name} onChange={(e) => setName(e.target.value)} maxLength={40} placeholder="เช่น มานี" autoFocus /></Field>
          <Field label="ชื่อผู้ใช้ / อีเมล (ใช้เข้าสู่ระบบ)"><Input value={username} onChange={(e) => setUsername(e.target.value)} required minLength={3} /></Field>
          {user && username.trim().toLowerCase() !== user.email && <p className="text-xs text-vermilion">เปลี่ยนชื่อผู้ใช้แล้วต้องใช้ชื่อใหม่ตอนเข้าสู่ระบบครั้งต่อไป</p>}
        </form>
      </Modal>

      <Modal open={pwOpen} title="เปลี่ยนรหัสผ่าน" onClose={() => setPwOpen(false)}
        footer={<><Button variant="ghost" type="button" onClick={() => setPwOpen(false)}>ยกเลิก</Button><Button type="submit" form="pw-form" disabled={changePw.isPending}>เปลี่ยนรหัสผ่าน</Button></>}>
        <form id="pw-form" onSubmit={onPw} className="space-y-4">
          <Field label="รหัสผ่านปัจจุบัน"><Input type="password" value={cur} onChange={(e) => setCur(e.target.value)} required autoComplete="current-password" /></Field>
          <Field label="รหัสผ่านใหม่ (8 ตัวขึ้นไป มีตัวอักษรและตัวเลข)"><Input type="password" value={pw1} onChange={(e) => setPw1(e.target.value)} required minLength={8} autoComplete="new-password" /></Field>
          <Field label="ยืนยันรหัสผ่านใหม่"><Input type="password" value={pw2} onChange={(e) => setPw2(e.target.value)} required minLength={8} autoComplete="new-password" /></Field>
        </form>
      </Modal>
    </div>
  )
}
