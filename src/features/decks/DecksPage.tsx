import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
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
      <div className="flex items-center justify-between">
        <h1 className="font-hanzi text-3xl font-bold">ชุดคำศัพท์ <span className="text-gold">词库</span></h1>
        {isAdmin && <Button onClick={() => open('new')}>＋ เพิ่มชุดคำศัพท์</Button>}
      </div>

      {data?.length === 0 && <div className="card-frame flex flex-col items-center p-8 text-center text-ink/60"><Mascot mood="sleep" size={110} />ยังไม่มีชุดคำศัพท์</div>}

      <div className="stagger grid gap-6 sm:grid-cols-2">
        {data?.map((d) => (
          <article key={d.id} className="card-frame flex flex-col gap-3 p-5">
            <div className="flex items-start gap-4">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full border-2 border-gold bg-vermilion font-hanzi text-sm font-bold text-white">
                {d.level ?? '词'}
              </div>
              <div className="min-w-0 flex-1">
                <h2 className="font-hanzi text-lg font-bold">{d.title}</h2>
                <p className="text-sm text-ink/60">{d.description}</p>
                <p className="mt-1 text-xs text-gold">{d.wordCount ?? 0} คำ</p>
              </div>
            </div>
            <div className="mt-auto flex flex-wrap items-center gap-2">
              <Link to={`/study/${d.id}`} className="rounded-lg bg-vermilion px-3 py-1.5 font-semibold text-white shadow hover:bg-vermilion-dark">ทบทวน</Link>
              <Link to={`/quiz/${d.id}`} className="rounded-lg border border-vermilion px-3 py-1.5 font-semibold text-vermilion hover:bg-vermilion/10">ทดสอบ</Link>
              {isAdmin && (
                <div className="ml-auto">
                  <KebabMenu label={`จัดการ ${d.title}`}>
                    <MenuItem to={`/decks/${d.id}/words`}>📖 จัดการคำศัพท์</MenuItem>
                    <MenuItem onClick={() => open(d)}>✏️ แก้ไขชุดคำศัพท์</MenuItem>
                    <MenuItem onClick={() => onDelete(d)} danger>🗑 ลบชุดคำศัพท์</MenuItem>
                  </KebabMenu>
                </div>
              )}
            </div>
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
