import { useState, type FormEvent } from 'react'
import Py from '../../components/Py'
import { Link, Navigate, useParams } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { Word } from '../../lib/api'
import { useAuth } from '../auth/AuthContext'
import { createWord, deleteWord, fetchDecks, fetchAllWords, updateWord, type WordInput } from './api'
import Modal from '../../components/Modal'
import { Button, Field, Input, Textarea } from '../../components/ui'
import { useToast } from '../../components/Toast'
import { useConfirm } from '../../components/Confirm'
import SpeakButton from '../../components/SpeakButton'
import { KebabMenu, MenuItem } from '../../components/Menu'
import PageHeader from '../../components/PageHeader'
import Mascot from '../../components/Mascot'
import { ArrowLeft, BookOpen, Pencil, Plus, Trash2 } from 'lucide-react'

const empty: WordInput = { hanzi: '', pinyin: '', meaning_th: '', example_zh: '', example_th: '' }

export default function WordsPage() {
  const { deckId = '' } = useParams()
  const { isAdmin } = useAuth()
  const qc = useQueryClient()
  const toast = useToast()
  const confirm = useConfirm()
  const { data: words, isLoading } = useQuery({ queryKey: ['words-all', deckId], queryFn: () => fetchAllWords(deckId), enabled: isAdmin })
  const { data: decks } = useQuery({ queryKey: ['decks'], queryFn: fetchDecks, enabled: isAdmin })
  const deck = decks?.find((d) => d.id === deckId)

  const [editing, setEditing] = useState<Word | 'new' | null>(null)
  const [form, setForm] = useState<WordInput>(empty)

  const refresh = () => {
    qc.invalidateQueries({ queryKey: ['words', deckId] })
    qc.invalidateQueries({ queryKey: ['decks'] })
    qc.invalidateQueries({ queryKey: ['study', deckId] })
  }

  const save = useMutation({
    mutationFn: () => (editing === 'new' ? createWord(deckId, form) : updateWord((editing as Word).id, form)),
    onSuccess: () => { toast(editing === 'new' ? 'เพิ่มคำศัพท์แล้ว' : 'บันทึกการแก้ไขแล้ว'); setEditing(null); refresh() },
    onError: (e: Error) => toast(e.message, 'error'),
  })
  const remove = useMutation({
    mutationFn: deleteWord,
    onSuccess: () => { toast('ลบคำศัพท์แล้ว'); refresh() },
    onError: (e: Error) => toast(e.message, 'error'),
  })

  if (!isAdmin) return <Navigate to="/decks" replace />

  function open(w: Word | 'new') {
    setForm(w === 'new' ? empty : {
      hanzi: w.hanzi, pinyin: w.pinyin, meaning_th: w.meaning_th, example_zh: w.example_zh ?? '', example_th: w.example_th ?? '',
    })
    setEditing(w)
  }
  async function onDelete(w: Word) {
    const ok = await confirm({ title: 'ลบคำศัพท์', message: `ลบ "${w.hanzi}" และประวัติการเรียนของคำนี้?`, confirmText: 'ลบ' })
    if (ok) remove.mutate(w.id)
  }
  function onSubmit(e: FormEvent) { e.preventDefault(); save.mutate() }
  const set = (k: keyof WordInput) => (e: { target: { value: string } }) => setForm({ ...form, [k]: e.target.value })

  const menu = (w: Word) => (
    <KebabMenu label={`จัดการ ${w.hanzi}`}>
      <MenuItem onClick={() => open(w)}><span className="flex items-center gap-2"><Pencil size={16} /> แก้ไข</span></MenuItem>
      <MenuItem onClick={() => onDelete(w)} danger><span className="flex items-center gap-2"><Trash2 size={16} /> ลบคำศัพท์</span></MenuItem>
    </KebabMenu>
  )

  return (
    <div className="space-y-6">
      <Link to="/decks" className="inline-flex items-center gap-1.5 text-sm font-semibold text-vermilion hover:underline"><ArrowLeft size={16} /> กลับไปชุดคำศัพท์</Link>
      <PageHeader
        icon={BookOpen}
        title={deck?.title ?? 'คำศัพท์'}
        zh="词"
        subtitle={words ? `${words.length} คำ${deck?.level ? ` · ${deck.level}` : ''}` : undefined}
        action={
          <button type="button" onClick={() => open('new')} className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 font-semibold text-vermilion shadow-md transition hover:-translate-y-0.5 hover:shadow-lg">
            <Plus size={18} /> เพิ่มคำศัพท์
          </button>
        }
      />

      {isLoading && <p className="text-ink/60">กำลังโหลด...</p>}
      {words?.length === 0 && (
        <div className="card-frame flex flex-col items-center p-10 text-center text-ink/60">
          <Mascot mood="sleep" size={110} />
          <p className="mt-2 font-hanzi font-semibold text-ink/70">ยังไม่มีคำศัพท์</p>
          <p className="text-sm">กดปุ่ม "เพิ่มคำศัพท์" เพื่อเริ่มต้น</p>
        </div>
      )}

      {words && words.length > 0 && (
        <>
          <div className="card-frame hidden overflow-hidden sm:block">
            <table className="w-full text-left text-sm">
              <thead className="bg-paper-dark/50 text-xs uppercase tracking-wide text-ink/50">
                <tr><th className="px-5 py-3 font-semibold">ตัวอักษร</th><th className="px-3 py-3 font-semibold">พินอิน</th><th className="px-3 py-3 font-semibold">ความหมาย</th><th className="px-3 py-3" /></tr>
              </thead>
              <tbody>
                {words.map((w) => (
                  <tr key={w.id} className="border-t border-paper-dark transition hover:bg-vermilion/[0.03]">
                    <td className="px-5 py-3 font-hanzi text-2xl font-bold"><span className="flex items-center gap-2">{w.hanzi}<SpeakButton text={w.hanzi} size="sm" /></span></td>
                    <td className="px-3 py-3 font-semibold text-vermilion"><Py value={w.pinyin} className="font-semibold text-vermilion" /></td>
                    <td className="px-3 py-3">{w.meaning_th}</td>
                    <td className="px-3 py-3 text-right">{menu(w)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="space-y-3 sm:hidden">
            {words.map((w) => (
              <div key={w.id} className="card-frame flex items-center gap-3 p-4">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2"><span className="font-hanzi text-2xl font-bold">{w.hanzi}</span><SpeakButton text={w.hanzi} size="sm" /></div>
                  <Py value={w.pinyin} as="p" className="text-sm font-semibold text-vermilion" />
                  <p className="break-words text-sm text-ink/70">{w.meaning_th}</p>
                </div>
                {menu(w)}
              </div>
            ))}
          </div>
        </>
      )}

      <Modal
        wide
        open={editing !== null}
        title={editing === 'new' ? 'เพิ่มคำศัพท์' : 'แก้ไขคำศัพท์'}
        onClose={() => setEditing(null)}
        footer={<>
          <Button variant="ghost" type="button" onClick={() => setEditing(null)}>ยกเลิก</Button>
          <Button form="word-form" disabled={save.isPending}>{save.isPending ? 'กำลังบันทึก...' : 'บันทึก'}</Button>
        </>}
      >
        <form id="word-form" onSubmit={onSubmit} className="grid gap-3 sm:grid-cols-2">
          <Field label="ตัวอักษรจีน *"><Input required className="font-hanzi text-lg" value={form.hanzi} onChange={set('hanzi')} /></Field>
          <Field label="พินอิน *"><Input required value={form.pinyin} onChange={set('pinyin')} /></Field>
          <div className="sm:col-span-2"><Field label="ความหมาย (ไทย) *"><Input required value={form.meaning_th} onChange={set('meaning_th')} /></Field></div>
          <div className="sm:col-span-2"><Field label="ประโยคตัวอย่าง (จีน)"><Textarea className="font-hanzi" value={form.example_zh} onChange={set('example_zh')} /></Field></div>
          <div className="sm:col-span-2"><Field label="ประโยคตัวอย่าง (ไทย)"><Textarea value={form.example_th} onChange={set('example_th')} /></Field></div>
        </form>
      </Modal>
    </div>
  )
}
