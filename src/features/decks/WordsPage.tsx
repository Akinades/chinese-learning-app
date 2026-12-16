import { useState, type FormEvent } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { Word } from '../../lib/api'
import { useAuth } from '../auth/AuthContext'
import { createWord, deleteWord, fetchDecks, fetchWords, updateWord, type WordInput } from './api'
import Modal from '../../components/Modal'
import { Button, Field, Input, Textarea } from '../../components/ui'
import { useToast } from '../../components/Toast'
import { useConfirm } from '../../components/Confirm'
import SpeakButton from '../../components/SpeakButton'
import { KebabMenu, MenuItem } from '../../components/Menu'

const empty: WordInput = { hanzi: '', pinyin: '', meaning_th: '', example_zh: '', example_th: '' }

export default function WordsPage() {
  const { deckId = '' } = useParams()
  const { isAdmin } = useAuth()
  const qc = useQueryClient()
  const toast = useToast()
  const confirm = useConfirm()
  const { data: words, isLoading } = useQuery({ queryKey: ['words', deckId], queryFn: () => fetchWords(deckId), enabled: isAdmin })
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

  return (
    <div className="space-y-6">
      <Link to="/decks" className="text-sm text-vermilion underline">← กลับไปชุดคำศัพท์</Link>
      <div className="flex items-center justify-between gap-3">
        <h1 className="font-hanzi text-3xl font-bold">{deck?.title ?? 'คำศัพท์'}</h1>
        <Button onClick={() => open('new')}>＋ เพิ่มคำศัพท์</Button>
      </div>

      <div className="card-frame overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-gold-light bg-paper-dark/60 text-ink/60">
            <tr><th className="p-3">ตัวอักษร</th><th className="p-3">พินอิน</th><th className="p-3">ความหมาย</th><th className="p-3" /></tr>
          </thead>
          <tbody>
            {isLoading && <tr><td className="p-3" colSpan={4}>กำลังโหลด...</td></tr>}
            {words?.length === 0 && <tr><td className="p-6 text-center text-ink/50" colSpan={4}>ยังไม่มีคำศัพท์</td></tr>}
            {words?.map((w) => (
              <tr key={w.id} className="border-b border-paper-dark last:border-0">
                <td className="p-3 font-hanzi text-xl font-bold"><span className="flex items-center gap-2">{w.hanzi}<SpeakButton text={w.hanzi} size="sm" /></span></td>
                <td className="p-3 text-vermilion">{w.pinyin}</td>
                <td className="p-3">{w.meaning_th}</td>
                <td className="p-3 text-right">
                  <KebabMenu label={`จัดการ ${w.hanzi}`}>
                    <MenuItem onClick={() => open(w)}>✏️ แก้ไข</MenuItem>
                    <MenuItem onClick={() => onDelete(w)} danger>🗑 ลบคำศัพท์</MenuItem>
                  </KebabMenu>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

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
