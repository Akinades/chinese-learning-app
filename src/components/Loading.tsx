import Mascot from './Mascot'

/** Centered in the page area by default; pass `inline` for a compact spinner inside a section. */
export default function Loading({ text = 'กำลังโหลด...', inline = false }: { text?: string; inline?: boolean }) {
  return (
    <div className={`flex flex-col items-center justify-center gap-1 text-ink/60 ${inline ? 'py-10' : 'min-h-[65vh]'}`} role="status">
      <Mascot mood="idle" size={inline ? 80 : 104} />
      <p className="text-sm">{text}</p>
    </div>
  )
}
