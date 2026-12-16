import { usePinyin } from '../lib/pinyinPref'

/** iOS-style switch bound to the global pinyin preference. */
export default function PinyinSwitch() {
  const { show, toggle } = usePinyin()
  return (
    <button type="button" role="switch" aria-checked={show} onClick={toggle} aria-label="แสดงพินอิน"
      className={`relative h-7 w-12 shrink-0 rounded-full transition ${show ? 'bg-vermilion' : 'bg-ink/20'}`}>
      <span className={`absolute top-0.5 h-6 w-6 rounded-full bg-white shadow transition-all ${show ? 'left-[1.4rem]' : 'left-0.5'}`} />
    </button>
  )
}
