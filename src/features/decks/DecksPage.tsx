import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { BookOpen, ClipboardCheck, GraduationCap, Layers, Lock, Zap, Library, Pencil, Plus, Trash2 } from 'lucide-react'
import type { Deck } from '../../lib/api'
import { useAuth } from '../auth/AuthContext'
import { createDeck, deleteDeck, fetchDecks, updateDeck, type DeckInput } from './api'
import Modal from '../../components/Modal'
import { Button, Field, Input, Textarea } from '../../components/ui'
import { useToast } from '../../components/Toast'
import { useConfirm } from '../../components/Confirm'
import { KebabMenu, MenuItem } from '../../components/Menu'
import Loading from '../../components/Loading'
import Mascot from '../../components/Mascot'
import PageHeader from '../../components/PageHeader'

const empty: DeckInput = { title: '', description: '', level: '' }

export default function DecksPage() {
  const { isAdmin } = useAuth()
  const qc = useQueryClient()
  const toast = useToast()
  const confirm = useConfirm()
  const { data, isLoading, error } = useQuery({ queryKey: ['decks'], queryFn: fetchDecks })

  // editing: null = closed, 'new' = create, Deck = edit
  const [editing, setEditing] = useState<Deck | 'new' | null>(null)
  const [form, setForm] = useState<DeckInput>(empty)

  function open(d: Deck | 'new') {
    setForm(d === 'new' ? empty : { title: d.title, description: d.description ?? '', level: d.level ?? '' })
    setEditing(d)
  }

  const save = useMutation({
    mutationFn: () => (editing === 'new' ? createDeck(form) : updateDeck((editing as Deck).id, form)),
    onSuccess: () => {
      toast(editing === 'new' ? 'เพิ่มชุดคำศัพท์แล้ว' : 'บันทึกการแก้ไขแล้ว')
      setEditing(null)
      qc.invalidateQueries({ queryKey: ['decks'] })
    },
    onError: (e: Error) => toast(e.message, 'error'),
  })
  const remove = useMutation({
    mutationFn: deleteDeck,
    onSuccess: () => { toast('ลบชุดคำศัพท์แล้ว'); qc.invalidateQueries({ queryKey: ['decks'] }) },
    onError: (e: Error) => toast(e.message, 'error'),
  })

  async function onDelete(d: Deck) {
    const ok = await confirm({
      title: 'ลบชุดคำศัพท์',
      message: `ลบ "${d.title}" พร้อมคำศัพท์ทั้งหมดและประวัติการเรียนที่เกี่ยวข้อง? การกระทำนี้ย้อนกลับไม่ได้`,
      confirmText: 'ลบ',
    })
    if (ok) remove.mutate(d.id)
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault()
    save.mutate()
  }

  if (isLoading) return <Loading />
  if (error) return <p className="text-vermilion">โหลดไม่สำเร็จ: {(error as Error).message}</p>

  return (
    <div className="space-y-6">
      <PageHeader
        icon={Library}
        title="ชุดคำศัพท์"
        zh="词库"
        subtitle="เลือกชุดคำศัพท์ที่ต้องการเรียนหรือทดสอบ"
        action={isAdmin && (
          <button type="button" onClick={() => open('new')} className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 font-semibold text-vermilion shadow-md transition hover:-translate-y-0.5 hover:shadow-lg">
            <Plus size={18} /> เพิ่มชุดคำศัพท์
          </button>
        )}
      />

      {data?.length === 0 && (
        <div className="card-frame flex flex-col items-center p-10 text-center text-ink/60">
          <Mascot mood="sleep" size={110} />
          <p className="mt-2 font-hanzi font-semibold text-ink/70">ยังไม่มีชุดคำศัพท์</p>
          <p className="text-sm">{isAdmin ? 'กดปุ่ม "เพิ่มชุดคำศัพท์" เพื่อเริ่มต้น' : 'โปรดรอผู้ดูแลเพิ่มชุดคำศัพท์'}</p>
        </div>
      )}

      <div className="stagger grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {data?.map((d) => (
          <article key={d.id} className="card-frame flex flex-col gap-4 p-5 transition duration-200 hover:-translate-y-1 hover:shadow-xl">
            <div className="flex items-start gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#c4262f] to-[#7d1620] font-hanzi text-sm font-bold text-white shadow-md shadow-vermilion/25 ring-2 ring-gold/60">
                {d.level ?? '词'}
              </div>
              <div className="min-w-0 flex-1">
                <h2 className="truncate font-hanzi text-lg font-bold leading-snug">{d.title}</h2>
                <p className="mt-0.5 line-clamp-2 min-h-[2.5rem] text-sm text-ink/60">{d.description || 'ชุดคำศัพท์ภาษาจีน'}</p>
              </div>
              {isAdmin && (
                <KebabMenu label={`จัดการ ${d.title}`}>
                  <MenuItem to={`/decks/${d.id}/words`}><span className="flex items-center gap-2"><BookOpen size={16} /> จัดการคำศัพท์</span></MenuItem>
                  <MenuItem onClick={() => open(d)}><span className="flex items-center gap-2"><Pencil size={16} /> แก้ไขชุดคำศัพท์</span></MenuItem>
                  <MenuItem onClick={() => onDelete(d)} danger><span className="flex items-center gap-2"><Trash2 size={16} /> ลบชุดคำศัพท์</span></MenuItem>
                </KebabMenu>
              )}
            </div>
            {(() => {
              const total = d.wordCount ?? 0, open = d.unlockedCount ?? 0, locked = open === 0
              return (<>
                <div>
                  <div className="flex items-center gap-2 text-xs">
                    <span className="inline-flex items-center gap-1 rounded-full bg-gold/15 px-2.5 py-1 font-semibold text-[#8a6a14]"><Layers size={13} /> ปลดล็อก {open}/{total} คำ</span>
                    {locked && total > 0 && <span className="ml-auto inline-flex items-center gap-1 text-ink/45"><Lock size={12} /> ยังไม่ปลดล็อก</span>}
                  </div>
                  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-ink/10"><div className="h-full rounded-full bg-gradient-to-r from-gold to-vermilion" style={{ width: total ? `${(open / total) * 100}%` : '0%' }} /></div>
                  {locked && total > 0 && <p className="mt-2 text-xs text-ink/55">เรียนบทเรียนก่อนเพื่อปลดล็อกคำศัพท์ — <Link to="/lessons" className="font-semibold text-vermilion">ไปที่บทเรียน</Link></p>}
                </div>
                <div className="mt-auto grid grid-cols-2 gap-2">
                  {locked ? (<>
                    <span className="inline-flex cursor-not-allowed items-center justify-center gap-1.5 rounded-xl bg-ink/10 px-3 py-2.5 font-semibold text-ink/40"><Lock size={16} /> เรียน</span>
                    <span className="inline-flex cursor-not-allowed items-center justify-center gap-1.5 rounded-xl border border-ink/15 px-3 py-2.5 font-semibold text-ink/40"><Lock size={16} /> ทดสอบ</span>
                  </>) : (<>
                    <Link to={`/learn/${d.id}`} className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-vermilion px-3 py-2.5 font-semibold text-white shadow-md shadow-vermilion/20 transition hover:bg-vermilion-dark"><GraduationCap size={17} /> เรียน</Link>
                    <Link to={`/quiz/${d.id}`} className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-vermilion/40 px-3 py-2.5 font-semibold text-vermilion transition hover:bg-vermilion/10"><ClipboardCheck size={17} /> ทดสอบ</Link>
                    <Link to={`/study/${d.id}`} className="col-span-2 inline-flex items-center justify-center gap-1.5 rounded-xl bg-ink/5 px-3 py-2 text-sm font-semibold text-ink/65 transition hover:bg-ink/10"><Zap size={15} /> ทบทวนเร็ว (การ์ดพลิก)</Link>
                  </>)}
                </div>
              </>)
            })()}
          </article>
        ))}
      </div>

      <Modal
        open={editing !== null}
        title={editing === 'new' ? 'เพิ่มชุดคำศัพท์' : 'แก้ไขชุดคำศัพท์'}
        onClose={() => setEditing(null)}
        footer={<>
          <Button variant="ghost" type="button" onClick={() => setEditing(null)}>ยกเลิก</Button>
          <Button form="deck-form" disabled={save.isPending}>{save.isPending ? 'กำลังบันทึก...' : 'บันทึก'}</Button>
        </>}
      >
        <form id="deck-form" onSubmit={onSubmit} className="space-y-3">
          <Field label="ชื่อชุดคำศัพท์ *">
            <Input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          </Field>
          <Field label="ระดับ (เช่น HSK1)">
            <Input value={form.level} onChange={(e) => setForm({ ...form, level: e.target.value })} />
          </Field>
          <Field label="คำอธิบาย">
            <Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </Field>
        </form>
      </Modal>
    </div>
  )
}
