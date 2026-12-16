import { useState, type FormEvent } from 'react'
import { Navigate } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '../../lib/api'
import { useAuth } from '../auth/AuthContext'
import Modal from '../../components/Modal'
import { Button, Field, Input, Select } from '../../components/ui'
import { useToast } from '../../components/Toast'
import { useConfirm } from '../../components/Confirm'
import { KebabMenu, MenuItem } from '../../components/Menu'
import PageHeader from '../../components/PageHeader'
import Mascot from '../../components/Mascot'
import { KeyRound, Plus, Shield, Trash2, User, Users } from 'lucide-react'

type Role = 'user' | 'admin'
type AdminUser = { id: string; email: string; role: Role; createdAt: string; cards: number }

export default function UsersPage() {
  const { isAdmin, user } = useAuth()
  const qc = useQueryClient()
  const toast = useToast()
  const confirm = useConfirm()
  const me = user?.id

  const [createOpen, setCreateOpen] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState<Role>('user')
  const [pwTarget, setPwTarget] = useState<AdminUser | null>(null)
  const [newPw, setNewPw] = useState('')

  const { data, isLoading } = useQuery({
    queryKey: ['admin-users'],
    queryFn: () => api<AdminUser[]>('/api/admin/users'),
    enabled: isAdmin,
  })
  const refresh = () => qc.invalidateQueries({ queryKey: ['admin-users'] })
  const onError = (e: Error) => toast(e.message, 'error')

  const create = useMutation({
    mutationFn: () => api('/api/admin/users', { method: 'POST', body: { email, password, role } }),
    onSuccess: () => { toast('เพิ่มผู้ใช้แล้ว'); setCreateOpen(false); refresh() },
    onError,
  })
  const patch = useMutation({
    mutationFn: (v: { id: string; body: { role?: Role; password?: string }; msg: string }) =>
      api(`/api/admin/users/${v.id}`, { method: 'PATCH', body: v.body }),
    onSuccess: (_d, v) => { toast(v.msg); refresh() },
    onError,
  })
  const remove = useMutation({
    mutationFn: (id: string) => api(`/api/admin/users/${id}`, { method: 'DELETE' }),
    onSuccess: () => { toast('ลบผู้ใช้แล้ว'); refresh() },
    onError,
  })

  if (!isAdmin) return <Navigate to="/" replace />

  function openCreate() { setEmail(''); setPassword(''); setRole('user'); setCreateOpen(true) }
  function onCreate(e: FormEvent) { e.preventDefault(); create.mutate() }
  function openPw(u: AdminUser) { setNewPw(''); setPwTarget(u) }
  function onPw(e: FormEvent) {
    e.preventDefault()
    if (!pwTarget) return
    patch.mutate({ id: pwTarget.id, body: { password: newPw }, msg: 'เปลี่ยนรหัสผ่านแล้ว' }, { onSuccess: () => setPwTarget(null) })
  }
  async function onDelete(u: AdminUser) {
    const ok = await confirm({ title: 'ลบผู้ใช้', message: `ลบ "${u.email}" และข้อมูลการเรียนทั้งหมด? การกระทำนี้ย้อนกลับไม่ได้`, confirmText: 'ลบ' })
    if (ok) remove.mutate(u.id)
  }

  const menu = (u: AdminUser) => (
    <KebabMenu label={`จัดการ ${u.email}`}>
      <MenuItem onClick={() => openPw(u)}><span className="flex items-center gap-2"><KeyRound size={16} /> เปลี่ยนรหัสผ่าน</span></MenuItem>
      {u.id !== me && <MenuItem onClick={() => onDelete(u)} danger><span className="flex items-center gap-2"><Trash2 size={16} /> ลบผู้ใช้</span></MenuItem>}
    </KebabMenu>
  )

  return (
    <div className="space-y-6">
      <PageHeader
        icon={Users}
        title="จัดการผู้ใช้"
        zh="用户"
        subtitle={data ? `ผู้ใช้ทั้งหมด ${data.length} คน` : undefined}
        action={
          <button type="button" onClick={openCreate} className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 font-semibold text-vermilion shadow-md transition hover:-translate-y-0.5 hover:shadow-lg">
            <Plus size={18} /> เพิ่มผู้ใช้
          </button>
        }
      />

      {isLoading && <p className="text-ink/60">กำลังโหลด...</p>}
      {data?.length === 0 && (
        <div className="card-frame flex flex-col items-center p-10 text-center text-ink/60"><Mascot mood="sleep" size={110} />ยังไม่มีผู้ใช้</div>
      )}

      {data && data.length > 0 && (
        <>
          <div className="card-frame hidden overflow-hidden md:block">
            <table className="w-full text-left text-sm">
              <thead className="bg-paper-dark/50 text-xs uppercase tracking-wide text-ink/50">
                <tr><th className="px-5 py-3 font-semibold">ผู้ใช้</th><th className="px-3 py-3 font-semibold">สิทธิ์</th><th className="px-3 py-3 font-semibold">การ์ด</th><th className="px-3 py-3 font-semibold">สมัครเมื่อ</th><th className="px-3 py-3" /></tr>
              </thead>
              <tbody>
                {data.map((u) => (
                  <tr key={u.id} className="border-t border-paper-dark transition hover:bg-vermilion/[0.03]">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <Avatar email={u.email} admin={u.role === 'admin'} />
                        <span className="font-medium">{u.email}{u.id === me && <span className="ml-2 text-xs text-ink/40">(คุณ)</span>}</span>
                      </div>
                    </td>
                    <td className="px-3 py-3">
                      <div className="flex items-center gap-2">
                        <RoleBadge role={u.role} />
                        <RoleSelect u={u} me={me} onChange={(r) => patch.mutate({ id: u.id, body: { role: r }, msg: 'เปลี่ยนสิทธิ์แล้ว' })} />
                      </div>
                    </td>
                    <td className="px-3 py-3 font-hanzi font-semibold">{u.cards}</td>
                    <td className="px-3 py-3 text-ink/70">{new Date(u.createdAt).toLocaleDateString('th-TH')}</td>
                    <td className="px-3 py-3 text-right">{menu(u)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="space-y-3 md:hidden">
            {data.map((u) => (
              <div key={u.id} className="card-frame p-4">
                <div className="flex items-center gap-3">
                  <Avatar email={u.email} admin={u.role === 'admin'} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{u.email}{u.id === me && <span className="ml-2 text-xs text-ink/40">(คุณ)</span>}</p>
                    <p className="text-xs text-ink/50">สมัครเมื่อ {new Date(u.createdAt).toLocaleDateString('th-TH')} · {u.cards} การ์ด</p>
                  </div>
                  {menu(u)}
                </div>
                <div className="mt-3 flex items-center gap-2">
                  <RoleBadge role={u.role} />
                  <RoleSelect u={u} me={me} onChange={(r) => patch.mutate({ id: u.id, body: { role: r }, msg: 'เปลี่ยนสิทธิ์แล้ว' })} />
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      <Modal
        open={createOpen}
        title="เพิ่มผู้ใช้"
        onClose={() => setCreateOpen(false)}
        footer={<>
          <Button variant="ghost" type="button" onClick={() => setCreateOpen(false)}>ยกเลิก</Button>
          <Button form="create-user" disabled={create.isPending}>{create.isPending ? 'กำลังสร้าง...' : 'เพิ่มผู้ใช้'}</Button>
        </>}
      >
        <form id="create-user" onSubmit={onCreate} className="space-y-3">
          <Field label="ชื่อผู้ใช้ / อีเมล *"><Input required value={email} onChange={(e) => setEmail(e.target.value)} /></Field>
          <Field label="รหัสผ่าน *"><Input required minLength={8} type="password" placeholder="8 ตัวขึ้นไป มีตัวอักษรและตัวเลข" value={password} onChange={(e) => setPassword(e.target.value)} /></Field>
          <Field label="สิทธิ์">
            <Select value={role} onChange={(e) => setRole(e.target.value as Role)}>
              <option value="user">ผู้ใช้</option>
              <option value="admin">ผู้ดูแล</option>
            </Select>
          </Field>
        </form>
      </Modal>

      <Modal
        open={!!pwTarget}
        title={`เปลี่ยนรหัสผ่าน: ${pwTarget?.email ?? ''}`}
        onClose={() => setPwTarget(null)}
        footer={<>
          <Button variant="ghost" type="button" onClick={() => setPwTarget(null)}>ยกเลิก</Button>
          <Button form="pw-form" disabled={patch.isPending}>บันทึก</Button>
        </>}
      >
        <form id="pw-form" onSubmit={onPw}>
          <Field label="รหัสผ่านใหม่ *"><Input required minLength={8} type="password" placeholder="8 ตัวขึ้นไป มีตัวอักษรและตัวเลข" value={newPw} onChange={(e) => setNewPw(e.target.value)} /></Field>
        </form>
      </Modal>
    </div>
  )
}

function Avatar({ email, admin }: { email: string; admin: boolean }) {
  return (
    <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-hanzi text-sm font-bold uppercase ${admin ? 'bg-gradient-to-br from-[#c4262f] to-[#7d1620] text-white' : 'bg-paper-dark text-ink/70'}`}>
      {email.slice(0, 2)}
    </span>
  )
}

function RoleBadge({ role }: { role: Role }) {
  return role === 'admin'
    ? <span className="inline-flex items-center gap-1 rounded-full bg-vermilion/10 px-2.5 py-1 text-xs font-semibold text-vermilion"><Shield size={12} /> ผู้ดูแล</span>
    : <span className="inline-flex items-center gap-1 rounded-full bg-ink/5 px-2.5 py-1 text-xs font-semibold text-ink/60"><User size={12} /> ผู้ใช้</span>
}

function RoleSelect({ u, me, onChange }: { u: AdminUser; me?: string; onChange: (r: Role) => void }) {
  return (
    <Select value={u.role} disabled={u.id === me} onChange={(e) => onChange(e.target.value as Role)} className="!w-auto !py-1 text-sm">
      <option value="user">ผู้ใช้</option>
      <option value="admin">ผู้ดูแล</option>
    </Select>
  )
}
