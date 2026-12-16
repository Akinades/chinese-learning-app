import Mascot from './Mascot'

export default function Loading({ text = 'กำลังโหลด...' }: { text?: string }) {
  return (
    <div className="flex flex-col items-center gap-1 py-10 text-ink/60" role="status">
      <Mascot mood="idle" size={96} />
      <p className="text-sm">{text}</p>
    </div>
  )
}
