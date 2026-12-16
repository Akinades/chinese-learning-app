// น้องหลง (小龙) — the baby-dragon mascot. Pure inline SVG + CSS animations (see index.css, "Mascot parts").
export type Mood = 'idle' | 'happy' | 'cheer' | 'wave' | 'think' | 'sad' | 'sleep' | 'talk'

const BODY = '#f0643c'
const OUTLINE = '#9c1c25'
const CREAM = '#ffe9bf'
const GOLD = '#e8b923'
const INK = '#2a1a14'

const bodyAnim: Record<Mood, string> = {
  idle: 'animate-float', talk: 'animate-float', wave: 'animate-float',
  happy: 'm-jump', cheer: 'm-jump', think: 'm-tilt', sad: 'm-droop', sleep: 'm-droop',
}

function Sparkle({ x, y, d = 0, s = 1 }: { x: number; y: number; d?: number; s?: number }) {
  return (
    <path
      className="m-sparkle" style={{ animationDelay: `${d}s` }}
      transform={`translate(${x} ${y}) scale(${s})`} fill={GOLD} stroke="#fff" strokeWidth="1"
      d="M0 -9 L2.5 -2.5 L9 0 L2.5 2.5 L0 9 L-2.5 2.5 L-9 0 L-2.5 -2.5Z"
    />
  )
}

function Eyes({ mood }: { mood: Mood }) {
  if (mood === 'happy' || mood === 'cheer')
    return <g fill="none" stroke={INK} strokeWidth="4.5" strokeLinecap="round"><path d="M67 80 Q78 65 89 80" /><path d="M111 80 Q122 65 133 80" /></g>
  if (mood === 'sleep')
    return <g fill="none" stroke={INK} strokeWidth="4" strokeLinecap="round"><path d="M67 78 Q78 88 89 78" /><path d="M111 78 Q122 88 133 78" /></g>
  const look = mood === 'think' ? { x: 3, y: -3 } : { x: 0, y: 0 }
  return (
    <g className="m-blink">
      {[78, 122].map((cx) => (
        <g key={cx}>
          <ellipse cx={cx} cy="79" rx="10" ry="12" fill="#fff" stroke={INK} strokeWidth="1.5" />
          <ellipse cx={cx + look.x} cy={80 + look.y} rx="7.5" ry="9.5" fill={INK} />
          <circle cx={cx + 2.5 + look.x} cy={76 + look.y} r="3" fill="#fff" />
          <circle cx={cx - 2.5 + look.x} cy={84 + look.y} r="1.5" fill="#fff" />
        </g>
      ))}
    </g>
  )
}

function Mouth({ mood }: { mood: Mood }) {
  if (mood === 'cheer' || mood === 'happy')
    return (
      <g>
        <path d="M89 103 Q100 128 111 103Z" fill="#7a1018" stroke={OUTLINE} strokeWidth="2" strokeLinejoin="round" />
        <ellipse cx="100" cy="115" rx="6" ry="3.5" fill="#ff8a96" />
      </g>
    )
  if (mood === 'talk')
    return (
      <g className="m-talk">
        <ellipse cx="100" cy="109" rx="7" ry="7" fill="#7a1018" stroke={OUTLINE} strokeWidth="2" />
        <ellipse cx="100" cy="112" rx="4" ry="2.5" fill="#ff8a96" />
      </g>
    )
  if (mood === 'sad') return <path d="M91 112 Q100 103 109 112" fill="none" stroke={OUTLINE} strokeWidth="3.5" strokeLinecap="round" />
  if (mood === 'sleep') return <ellipse cx="100" cy="108" rx="3" ry="2.5" fill="#7a1018" />
  if (mood === 'think') return <path d="M93 108 Q100 107 107 109" fill="none" stroke={OUTLINE} strokeWidth="3.5" strokeLinecap="round" />
  return <path d="M91 105 Q100 115 109 105" fill="none" stroke={OUTLINE} strokeWidth="3.5" strokeLinecap="round" />
}

export default function Mascot({ mood = 'idle', size = 140, className = '' }: { mood?: Mood; size?: number; className?: string }) {
  const up = mood === 'cheer' || mood === 'happy'
  return (
    <svg
      viewBox="0 0 200 200" width={size} height={size} className={className} aria-hidden="true" focusable="false"
      style={{ overflow: 'visible', filter: 'drop-shadow(0 0 1.5px #fff) drop-shadow(0 2px 3px rgb(0 0 0 / 0.25))' }}
    >
      {/* cloud puff */}
      <g fill="#fffaf0" stroke="#e6d28a" strokeWidth="2">
        <ellipse cx="100" cy="182" rx="62" ry="12" />
        <circle cx="62" cy="178" r="14" /><circle cx="84" cy="173" r="16" /><circle cx="118" cy="173" r="16" /><circle cx="140" cy="178" r="14" />
      </g>
      <ellipse cx="100" cy="184" rx="58" ry="9" fill="#fffaf0" />

      <g className={bodyAnim[mood]} style={{ transformBox: 'fill-box', transformOrigin: '50% 100%' }}>
        {/* tail */}
        <g className="m-tail">
          <path d="M146 142 C182 154 196 120 176 110 C166 106 160 118 169 123" fill="none" stroke={OUTLINE} strokeWidth="17" strokeLinecap="round" />
          <path d="M146 142 C182 154 196 120 176 110 C166 106 160 118 169 123" fill="none" stroke={BODY} strokeWidth="12" strokeLinecap="round" />
          <path d="M168 120 Q164 106 176 100 Q174 112 184 112 Q180 122 168 120Z" fill={GOLD} stroke="#b8901a" strokeWidth="1.5" strokeLinejoin="round" />
        </g>

        {/* feet */}
        <ellipse cx="78" cy="168" rx="17" ry="9" fill={BODY} stroke={OUTLINE} strokeWidth="3" />
        <ellipse cx="122" cy="168" rx="17" ry="9" fill={BODY} stroke={OUTLINE} strokeWidth="3" />
        <g fill={CREAM}><circle cx="70" cy="170" r="2.5" /><circle cx="78" cy="172" r="2.5" /><circle cx="86" cy="170" r="2.5" />
          <circle cx="114" cy="170" r="2.5" /><circle cx="122" cy="172" r="2.5" /><circle cx="130" cy="170" r="2.5" /></g>

        {/* body + belly */}
        <ellipse cx="100" cy="135" rx="46" ry="38" fill={BODY} stroke={OUTLINE} strokeWidth="3" />
        <ellipse cx="100" cy="143" rx="29" ry="27" fill={CREAM} />
        <g fill="none" stroke="#f3cf8e" strokeWidth="2"><path d="M80 134 H120" /><path d="M78 144 H122" /><path d="M81 154 H119" /></g>

        {/* arms */}
        <ellipse cx={up ? 55 : 57} cy={up ? 112 : 132} rx="9" ry="15" transform={`rotate(${up ? -38 : 22} ${up ? 55 : 57} ${up ? 112 : 132})`} fill={BODY} stroke={OUTLINE} strokeWidth="3" />
        {mood === 'wave' ? (
          <g className="m-arm-wave"><ellipse cx="146" cy="108" rx="9" ry="15" transform="rotate(35 146 108)" fill={BODY} stroke={OUTLINE} strokeWidth="3" /></g>
        ) : (
          <ellipse cx={up ? 145 : 143} cy={up ? 112 : 132} rx="9" ry="15" transform={`rotate(${up ? 38 : -22} ${up ? 145 : 143} ${up ? 112 : 132})`} fill={BODY} stroke={OUTLINE} strokeWidth="3" />
        )}

        {/* side fins */}
        <g fill={GOLD} stroke="#b8901a" strokeWidth="2" strokeLinejoin="round">
          <path d="M56 66 Q36 60 34 80 Q46 78 54 88Z" /><path d="M144 66 Q164 60 166 80 Q154 78 146 88Z" />
        </g>

        {/* horns + mane */}
        <g fill="#f4cd55" stroke="#b8901a" strokeWidth="2" strokeLinejoin="round">
          <path d="M70 46 Q64 22 58 14 Q82 18 88 40Z" /><path d="M130 46 Q136 22 142 14 Q118 18 112 40Z" />
        </g>
        <path d="M86 38 Q92 14 100 22 Q108 14 114 38 Q100 30 86 38Z" fill={GOLD} stroke="#b8901a" strokeWidth="2" strokeLinejoin="round" />

        {/* head */}
        <circle cx="100" cy="80" r="47" fill={BODY} stroke={OUTLINE} strokeWidth="3" />
        <ellipse cx="82" cy="52" rx="14" ry="7" fill="#fff" opacity=".28" transform="rotate(-20 82 52)" />

        {/* cheeks, muzzle, nostrils, whiskers */}
        <circle cx="64" cy="96" r="8" fill="#ff8f9c" opacity=".75" /><circle cx="136" cy="96" r="8" fill="#ff8f9c" opacity=".75" />
        <ellipse cx="100" cy="98" rx="23" ry="15" fill={CREAM} />
        <circle cx="93" cy="93" r="2" fill={OUTLINE} /><circle cx="107" cy="93" r="2" fill={OUTLINE} />
        <g fill="none" stroke="#f6c453" strokeWidth="2.5" strokeLinecap="round">
          <path d="M78 99 C62 94 52 104 40 98" /><path d="M122 99 C138 94 148 104 160 98" />
        </g>

        <Eyes mood={mood} />
        <Mouth mood={mood} />
        {mood === 'sad' && (<>
          <path d="M66 62 L88 68 M134 62 L112 68" stroke={OUTLINE} strokeWidth="3.5" strokeLinecap="round" />
          <path className="animate-float" d="M70 90 Q64 100 70 104 Q76 100 70 90Z" fill="#7ec8ff" stroke="#3b8fd4" strokeWidth="1.5" />
        </>)}
      </g>

      {/* extras */}
      {up && (<><Sparkle x={30} y={50} /><Sparkle x={170} y={44} d={0.4} s={1.2} /><Sparkle x={22} y={104} d={0.8} s={0.8} /><Sparkle x={178} y={100} d={0.2} s={0.9} /></>)}
      {mood === 'think' && <text x="150" y="40" fontSize="34" fontWeight="800" fill={GOLD} stroke="#b8901a" strokeWidth="1" className="animate-float" fontFamily="sans-serif">?</text>}
      {mood === 'sleep' && (
        <g fill={GOLD} stroke="#b8901a" strokeWidth="1" fontWeight="800" fontFamily="sans-serif">
          <text x="140" y="46" fontSize="22" className="m-zzz">z</text>
          <text x="152" y="32" fontSize="28" className="m-zzz" style={{ animationDelay: '0.8s' }}>Z</text>
        </g>
      )}
    </svg>
  )
}
