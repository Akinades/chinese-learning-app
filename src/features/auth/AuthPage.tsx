import { useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { BookOpen, Eye, EyeOff, Flame, Gamepad2, Lock, Mail, TriangleAlert, User, Volume2, type LucideIcon } from 'lucide-react'
import { api, type Session } from '../../lib/api'
import { useAuth } from './AuthContext'
import { InkMountains, DragonIcon, Lantern } from '../../components/art'
import Mascot from '../../components/Mascot'
import { useHideDock } from '../../lib/useHideDock'

const FEATURES: { icon: LucideIcon; title: string; desc: string }[] = [
  { icon: BookOpen, title: 'บทเรียนตามสถานการณ์จริง', desc: 'ทักทาย สั่งอาหาร ถามทาง เรียนทีละบท พูดได้ทันที' },
  { icon: Volume2, title: 'ฟังเสียงจีนทุกประโยค', desc: 'แตะคำไหนก็ได้ยินเสียง พร้อมพินอิน' },
  { icon: Gamepad2, title: 'เกมสนุก ไม่น่าเบื่อ', desc: 'จับคู่ ฟังเสียง เรียงประโยค สะสม XP' },
  { icon: Flame, title: 'เรียนต่อเนื่องทุกวัน', desc: 'สะสม streak และปลดล็อกตราความสำเร็จ' },
]

const PETALS = [
  { left: '6%', size: 12, dur: 15, delay: 0, dx: 60 }, { left: '18%', size: 9, dur: 12, delay: 4, dx: -40 },
  { left: '31%', size: 14, dur: 17, delay: 8, dx: 50 }, { left: '47%', size: 10, dur: 13, delay: 2, dx: -60 },
  { left: '62%', size: 13, dur: 16, delay: 6, dx: 40 }, { left: '76%', size: 9, dur: 12, delay: 10, dx: -50 },
  { left: '90%', size: 12, dur: 15, delay: 3, dx: -30 },
]

export default function AuthPage({ mode }: { mode: 'login' | 'signup' }) {
  const { signedIn, signIn } = useAuth()
  useHideDock()
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [show, setShow] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  if (signedIn) return <Navigate to="/" replace />
  const login = mode === 'login'

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      const s = await api<Session>(`/api/auth/${login ? 'login' : 'signup'}`, { method: 'POST', body: login ? { email, password } : { email, password, name } })
      signIn(s.token, s.user)
      navigate('/')
    } catch (err) {
      setError((err as Error).message)
    }
    setBusy(false)
  }

  const tab = (active: boolean) =>
    `flex-1 rounded-xl py-2 text-center text-sm font-semibold transition ${active ? 'bg-vermilion text-white shadow' : 'text-ink/60 hover:text-ink'}`

  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-[#c4262f] via-vermilion to-[#6f1219]">
      {/* ambient decoration */}
      <div className="pointer-events-none absolute -left-24 -top-24 h-80 w-80 rounded-full bg-white/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 right-0 h-96 w-96 rounded-full bg-gold/20 blur-3xl" />
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
        {PETALS.map((p, i) => (
          <span key={i} className="petal" style={{ left: p.left, width: p.size, height: p.size, ['--dur' as string]: `${p.dur}s`, ['--delay' as string]: `-${p.delay}s`, ['--dx' as string]: `${p.dx}px` }} />
        ))}
      </div>
      <Lantern className="pointer-events-none absolute left-3 top-0 h-24 w-12 lg:hidden" />
      <Lantern className="pointer-events-none absolute right-3 top-0 h-20 w-10 lg:right-12 lg:h-32 lg:w-16" />
      <InkMountains className="pointer-events-none absolute inset-x-0 bottom-0 h-44 w-full opacity-60 lg:h-72" />

      <div className="relative z-10 mx-auto grid min-h-screen max-w-6xl items-center gap-8 px-5 py-10 lg:grid-cols-[1.1fr_1fr] lg:gap-16 lg:px-10">
        {/* Brand */}
        <section className="text-center text-white lg:text-left">
          <div className="mx-auto mt-10 flex w-fit items-center gap-3 lg:mx-0 lg:mt-0">
            <DragonIcon className="h-12 w-12 animate-stamp" />
            <div className="text-left leading-tight">
              <h1 className="font-brush text-5xl drop-shadow lg:text-6xl">学中文</h1>
            </div>
          </div>
          <p className="mt-3 font-hanzi text-2xl font-bold leading-snug sm:text-3xl lg:mt-8 lg:text-5xl">
            เรียนภาษาจีน<br className="hidden lg:block" /><span className="text-gold-light"> พูดได้จริงทุกวัน</span>
          </p>
          <p className="mx-auto mt-3 max-w-sm text-sm text-white/80 lg:mx-0 lg:max-w-md lg:text-base">
            บทเรียนสั้นๆ ตามสถานการณ์ในชีวิตจริง พร้อมเสียงเจ้าของภาษา เกม และมังกรน้อยคอยเป็นกำลังใจ
          </p>
          <div className="mt-6 hidden gap-3 lg:grid lg:max-w-md">
            {FEATURES.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="glass flex items-center gap-4 rounded-2xl px-4 py-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/20 text-gold-light"><Icon size={22} /></span>
                <div><p className="font-semibold">{title}</p><p className="text-sm text-white/75">{desc}</p></div>
              </div>
            ))}
          </div>
        </section>

        {/* Form */}
        <section className="relative mx-auto w-full max-w-md">
          <Mascot mood="wave" size={92} className="absolute -top-16 right-3 z-20 sm:-top-20 sm:right-6 sm:scale-110" />
          <form onSubmit={onSubmit} className="relative space-y-5 rounded-3xl bg-white p-6 shadow-2xl ring-1 ring-black/5 sm:p-8">
            <div className="flex rounded-2xl bg-paper-dark/70 p-1">
              <Link to="/login" className={tab(login)}>เข้าสู่ระบบ</Link>
              <Link to="/signup" className={tab(!login)}>สมัครสมาชิก</Link>
            </div>

            <div>
              <h2 className="font-hanzi text-2xl font-bold">{login ? 'ยินดีต้อนรับกลับมา' : 'เริ่มต้นเรียนฟรี'}</h2>
              <p className="text-sm text-ink/55">{login ? 'เข้าสู่ระบบเพื่อเรียนต่อจากที่ค้างไว้' : 'สร้างบัญชีใน 10 วินาที แล้วเริ่มบทแรกได้เลย'}</p>
            </div>

            {!login && (
              <label className="block">
                <span className="mb-1.5 block text-sm font-semibold text-ink/70">ชื่อผู้ใช้ (ที่แสดงในแอป)</span>
                <span className="relative block">
                  <User size={18} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink/35" />
                  <input className="input !rounded-xl !py-3 !pl-11" type="text" required minLength={2} maxLength={40} autoComplete="nickname"
                    placeholder="เช่น มานี" value={name} onChange={(e) => setName(e.target.value)} />
                </span>
              </label>
            )}

            <label className="block">
              <span className="mb-1.5 block text-sm font-semibold text-ink/70">{login ? 'ชื่อผู้ใช้ / อีเมล' : 'อีเมล (ใช้เข้าสู่ระบบ)'}</span>
              <span className="relative block">
                {login ? <User size={18} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink/35" /> : <Mail size={18} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink/35" />}
                <input className="input !rounded-xl !py-3 !pl-11" type={login ? 'text' : 'email'} required autoComplete="username"
                  placeholder={login ? 'ชื่อผู้ใช้ของคุณ' : 'you@example.com'} value={email} onChange={(e) => setEmail(e.target.value)} />
              </span>
            </label>

            <label className="block">
              <span className="mb-1.5 block text-sm font-semibold text-ink/70">รหัสผ่าน</span>
              <span className="relative block">
                <Lock size={18} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink/35" />
                <input className="input !rounded-xl !py-3 !pl-11 !pr-12" type={show ? 'text' : 'password'} required minLength={login ? 1 : 8}
                  autoComplete={login ? 'current-password' : 'new-password'} placeholder={login ? 'รหัสผ่าน' : '8 ตัวขึ้นไป มีตัวอักษรและตัวเลข'}
                  value={password} onChange={(e) => setPassword(e.target.value)} />
                <button type="button" onClick={() => setShow((v) => !v)} aria-label={show ? 'ซ่อนรหัสผ่าน' : 'แสดงรหัสผ่าน'}
                  className="absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-ink/40 transition hover:bg-paper-dark hover:text-ink">
                  {show ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </span>
            </label>

            {error && (
              <p role="alert" className="flex items-start gap-2 rounded-xl bg-vermilion/10 px-3 py-2.5 text-sm text-vermilion">
                <TriangleAlert size={16} className="mt-0.5 shrink-0" />{error}
              </p>
            )}

            <button disabled={busy}
              className="shimmer w-full rounded-xl bg-gradient-to-r from-vermilion to-[#d6402f] py-3.5 text-base font-bold text-white shadow-lg shadow-vermilion/30 transition hover:brightness-110 active:scale-[0.98] disabled:opacity-60">
              {busy ? 'กรุณารอสักครู่...' : login ? 'เข้าสู่ระบบ' : 'สมัครสมาชิกและเริ่มเรียน'}
            </button>

            <p className="text-center text-xs text-ink/40">千里之行，始于足下 · การเดินทางพันลี้ เริ่มจากก้าวแรก</p>
          </form>
        </section>
      </div>
    </div>
  )
}
