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

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-hanzi text-3xl font-bold">จัดการผู้ใช้ <span className="text-gold">用户</span></h1>
        <Button onClick={openCreate}>＋ เพิ่มผู้ใช้</Button>
      </div>

      <div className="card-frame overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-gold-light bg-paper-dark/60 text-ink/60">
            <tr><th className="p-3">ผู้ใช้</th><th className="p-3">สิทธิ์</th><th className="p-3">การ์ด</th><th className="p-3">สมัครเมื่อ</th><th className="p-3" /></tr>
          </thead>
          <tbody>
            {isLoading && <tr><td className="p-3" colSpan={5}>กำลังโหลด...</td></tr>}
            {data?.map((u) => (
              <tr key={u.id} className="border-b border-paper-dark last:border-0">
                <td className="p-3 font-medium">{u.email}{u.id === me && <span className="ml-2 text-xs text-ink/40">(คุณ)</span>}</td>
                <td className="p-3">
                  <Select
                    value={u.role}
                    disabled={u.id === me}
                    onChange={(e) => patch.mutate({ id: u.id, body: { role: e.target.value as Role }, msg: 'เปลี่ยนสิทธิ์แล้ว' })}
                    className="!w-auto !py-1"
                  >
                    <option value="user">ผู้ใช้</option>
                    <option value="admin">ผู้ดูแล</option>
                  </Select>
                </td>
                <td className="p-3">{u.cards}</td>
                <td className="p-3">{new Date(u.createdAt).toLocaleDateString('th-TH')}</td>
                <td className="p-3 text-right">
                  <KebabMenu label={`จัดการ ${u.email}`}>
                    <MenuItem onClick={() => openPw(u)}>🔑 เปลี่ยนรหัสผ่าน</MenuItem>
                    {u.id !== me && <MenuItem onClick={() => onDelete(u)} danger>🗑 ลบผู้ใช้</MenuItem>}
                  </KebabMenu>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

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
          <Field label="รหัสผ่าน *"><Input required minLength={6} type="password" placeholder="อย่างน้อย 6 ตัวอักษร" value={password} onChange={(e) => setPassword(e.target.value)} /></Field>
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
          <Field label="รหัสผ่านใหม่ *"><Input required minLength={6} type="password" placeholder="อย่างน้อย 6 ตัวอักษร" value={newPw} onChange={(e) => setNewPw(e.target.value)} /></Field>
        </form>
      </Modal>
    </div>
  )
}
