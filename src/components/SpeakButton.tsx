import { Volume2 } from 'lucide-react'
import { useState } from 'react'
import { speak, hasChineseVoice, speechSupported } from '../lib/speech'
import { useToast } from './Toast'

let warned = false

export default function SpeakButton({ text, rate, className = '', size = 'md' }: { text: string; rate?: number; className?: string; size?: 'sm' | 'md' | 'lg' }) {
  const [playing, setPlaying] = useState(false)
  const toast = useToast()
  const dim = size === 'sm' ? 'h-7 w-7 text-sm' : size === 'lg' ? 'h-12 w-12 text-xl' : 'h-9 w-9 text-base'

  async function play(e: { stopPropagation: () => void }) {
    e.stopPropagation() // may sit inside clickable cards
    if (!speechSupported || !(await hasChineseVoice())) {
      if (!warned) { warned = true; toast('เครื่องนี้ไม่มีเสียงภาษาจีน — ติดตั้ง Chinese voice ในระบบหรือใช้ Chrome/Edge', 'error') }
      return
    }
    setPlaying(true)
    await speak(text, { rate })
    setPlaying(false)
  }

  return (
    <button
      type="button"
      onClick={play}
      aria-label={`ฟังเสียง ${text}`}
      className={`inline-flex shrink-0 items-center justify-center rounded-full border border-gold bg-white text-vermilion shadow-sm transition hover:bg-vermilion hover:text-white ${playing ? 'animate-pulse bg-vermilion text-white' : ''} ${dim} ${className}`}
    >
      <Volume2 size={size === 'lg' ? 22 : size === 'sm' ? 14 : 18} />
    </button>
  )
}
