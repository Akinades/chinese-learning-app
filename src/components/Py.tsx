import { usePinyin } from '../lib/pinyinPref'
import { py } from '../lib/pinyin'

/** Pinyin line for Chinese text; renders nothing when the learner turned pinyin off. Pass `value` to use stored pinyin instead of generating it. */
export default function Py({ text, value, className = 'text-sm font-medium text-vermilion', as: Tag = 'span' }: { text?: string; value?: string | null; className?: string; as?: 'span' | 'p' | 'div' }) {
  const { show } = usePinyin()
  const v = value ?? (text ? py(text) : '')
  if (!show || !v) return null
  return <Tag className={className}>{v}</Tag>
}
