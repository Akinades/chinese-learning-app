import { useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { api, type Session } from '../../lib/api'
import { useAuth } from './AuthContext'
import { Bamboo, CloudDivider, InkMountains, Lantern, Seal } from '../../components/art'
import { Button, Field, Input } from '../../components/ui'
import Mascot from '../../components/Mascot'
import { useHideDock } from '../../lib/useHideDock'

export default function AuthPage({ mode }: { mode: 'login' | 'signup' }) {
  const { signedIn, signIn } = useAuth()
  useHideDock()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  if (signedIn) return <Navigate to="/" replace />

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      const s = await api<Session>(`/api/auth/${mode === 'login' ? 'login' : 'signup'}`, {
        method: 'POST',
        body: { email, password },
      })
      signIn(s.token, s.user)
      navigate('/')
    } catch (err) {
      setError((err as Error).message)
    }
    setBusy(false)
  }

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* Hero */}
      <section className="relative flex min-h-80 flex-col items-center justify-center overflow-hidden bg-vermilion px-6 py-10 text-center text-white lg:min-h-screen">
        <div className="absolute inset-x-0 top-0 flex justify-around px-8 opacity-95">
          <Lantern className="h-28 w-14 lg:h-40 lg:w-20" />
          <Lantern className="mt-6 hidden h-24 w-12 lg:block" />
          <Lantern className="h-24 w-12 lg:h-36 lg:w-18" />
        </div>
        <Bamboo className="absolute bottom-24 left-2 hidden h-56 opacity-60 lg:block" />
        <div className="relative z-10 mt-16 lg:mt-0">
          <h1 className="font-brush text-7xl drop-shadow lg:text-9xl">学中文</h1>
          <p className="mt-2 font-hanzi text-lg tracking-[0.3em] text-gold-light">เรียนภาษาจีนทุกวัน</p>
          <p className="mx-auto mt-4 hidden max-w-xs text-sm text-white/80 lg:block">
            千里之行，始于足下 — การเดินทางพันลี้ เริ่มต้นจากก้าวแรก
          </p>
        </div>
        <InkMountains className="pointer-events-none absolute inset-x-0 bottom-0 h-40 w-full lg:h-60" />
        <Mascot mood="wave" size={130} className="absolute bottom-2 left-1/2 z-10 -translate-x-1/2 lg:bottom-8 lg:scale-125" />
      </section>

      {/* Form */}
      <section className="flex items-center justify-center px-4 py-10">
        <form onSubmit={onSubmit} className="card-frame w-full max-w-sm space-y-4 p-7">
          <div className="flex items-center gap-3">
            <Seal className="h-10 w-10 animate-stamp text-2xl" />
            <h2 className="font-hanzi text-2xl font-bold">{mode === 'login' ? 'เข้าสู่ระบบ' : 'สมัครสมาชิก'}</h2>
          </div>
          <CloudDivider className="opacity-70" />
          <Field label={mode === 'login' ? 'ชื่อผู้ใช้ / อีเมล' : 'อีเมล'}>
            <Input
              type={mode === 'login' ? 'text' : 'email'}
              required
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </Field>
          <Field label="รหัสผ่าน">
            <Input
              type="password"
              required
              minLength={6}
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              placeholder="อย่างน้อย 6 ตัวอักษร"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </Field>
          {error && <p className="rounded-lg bg-vermilion/10 px-3 py-2 text-sm text-vermilion">{error}</p>}
          <Button shimmer disabled={busy} className="w-full py-2.5">
            {busy ? 'กรุณารอสักครู่...' : mode === 'login' ? 'เข้าสู่ระบบ' : 'สมัครสมาชิก'}
          </Button>
          <p className="text-center text-sm text-ink/60">
            {mode === 'login' ? (
              <>ยังไม่มีบัญชี? <Link className="font-semibold text-vermilion underline" to="/signup">สมัครสมาชิก</Link></>
            ) : (
              <>มีบัญชีแล้ว? <Link className="font-semibold text-vermilion underline" to="/login">เข้าสู่ระบบ</Link></>
            )}
          </p>
        </form>
      </section>
    </div>
  )
}
