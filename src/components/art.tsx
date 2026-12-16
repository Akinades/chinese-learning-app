// Hand-drawn SVG illustrations in a Chinese style. Colors follow the theme tokens.
type P = { className?: string }

export function Lantern({ className }: P) {
  return (
    <svg viewBox="0 0 80 150" className={`animate-sway origin-top ${className ?? ''}`} style={{ animationDelay: `${-((className?.length ?? 0) % 5)}s` }} aria-hidden>
      <line x1="40" y1="0" x2="40" y2="22" stroke="#8f1820" strokeWidth="2" />
      <rect x="26" y="20" width="28" height="8" rx="2" fill="#c9a227" />
      <ellipse cx="40" cy="64" rx="34" ry="38" fill="#b3202a" />
      <ellipse cx="40" cy="64" rx="22" ry="38" fill="none" stroke="#e6d28a" strokeWidth="1.5" opacity=".7" />
      <ellipse cx="40" cy="64" rx="9" ry="38" fill="none" stroke="#e6d28a" strokeWidth="1.5" opacity=".7" />
      <rect x="26" y="100" width="28" height="8" rx="2" fill="#c9a227" />
      <text x="40" y="74" textAnchor="middle" fontSize="26" fill="#e6d28a" fontFamily="Ma Shan Zheng, serif">福</text>
      {[30, 36, 40, 44, 50].map((x) => (
        <line key={x} x1={x} y1="108" x2={x} y2="140" stroke="#c9a227" strokeWidth="2" strokeLinecap="round" />
      ))}
    </svg>
  )
}

export function InkMountains({ className }: P) {
  return (
    <svg viewBox="0 0 800 240" preserveAspectRatio="xMidYMax slice" className={className} aria-hidden>
      <defs>
        <linearGradient id="sun" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#d6414a" />
          <stop offset="1" stopColor="#b3202a" />
        </linearGradient>
        <linearGradient id="mist" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f7f1e3" stopOpacity="0" />
          <stop offset="1" stopColor="#f7f1e3" stopOpacity=".9" />
        </linearGradient>
      </defs>
      <circle cx="610" cy="82" r="48" fill="url(#sun)" opacity=".92" className="animate-glow" style={{ transformBox: 'fill-box', transformOrigin: 'center' }} />
      <path d="M0 190 L90 100 L150 150 L240 60 L340 160 L420 110 L520 170 L610 120 L700 175 L800 130 V240 H0Z" fill="#3a332e" opacity=".35" />
      <path d="M0 215 L70 150 L130 190 L230 110 L320 200 L410 150 L500 205 L590 160 L690 210 L800 170 V240 H0Z" fill="#2a2420" opacity=".6" />
      <path d="M0 240 V222 L100 190 L190 220 L300 180 L400 225 L520 195 L640 228 L740 205 L800 220 V240Z" fill="#1f1a17" />
      <rect y="150" width="800" height="90" fill="url(#mist)" />
      <g fill="none" stroke="#c9a227" strokeWidth="1.5" opacity=".8" className="animate-drift">
        <path d="M60 50 q10 -10 20 0 q10 -10 20 0 q10 -10 20 0" />
        <path d="M300 30 q10 -10 20 0 q10 -10 20 0 q10 -10 20 0" />
        <path d="M430 70 q10 -10 20 0 q10 -10 20 0" />
      </g>
    </svg>
  )
}

/** Tileable cloud (祥云) pattern as a CSS background-image data URL. */
const cloud = `<svg xmlns='http://www.w3.org/2000/svg' width='80' height='40' viewBox='0 0 80 40'><g fill='none' stroke='#c9a227' stroke-width='1.2' opacity='.55'><path d='M10 30a8 8 0 0 1 14-5a10 10 0 0 1 18 2a7 7 0 0 1 4 13'/><path d='M50 14a6 6 0 0 1 10-4a8 8 0 0 1 14 3'/></g></svg>`
export const cloudBg = { backgroundImage: `url("data:image/svg+xml;utf8,${encodeURIComponent(cloud)}")` }

export function CloudDivider({ className = '' }: P) {
  return <div aria-hidden className={`h-8 w-full ${className}`} style={cloudBg} />
}

export function Seal({ char = '学', className }: P & { char?: string }) {
  return (
    <span
      className={`inline-flex items-center justify-center rounded-md border-2 border-white/80 bg-vermilion font-brush leading-none text-white shadow ${className ?? 'h-10 w-10 text-2xl'}`}
      aria-hidden
    >
      {char}
    </span>
  )
}

export function Bamboo({ className }: P) {
  return (
    <svg viewBox="0 0 60 220" className={className} aria-hidden>
      {[0, 1, 2].map((i) => (
        <g key={i} transform={`translate(${12 + i * 16} 0)`}>
          <rect x="0" y="0" width="7" height="220" rx="3" fill="#4d6b3c" opacity={0.85 - i * 0.15} />
          {[40, 90, 140, 190].map((y) => (
            <rect key={y} x="-1" y={y + i * 6} width="9" height="3" rx="1.5" fill="#2f4526" />
          ))}
        </g>
      ))}
      <path d="M20 60 q20 -18 36 -8 q-18 14 -36 8Z M24 120 q22 -14 34 0 q-20 12 -34 0Z" fill="#6c8f55" />
    </svg>
  )
}

/** Baby-dragon app icon (same artwork as the favicon). */
export function DragonIcon({ className = '' }: { className?: string }) {
  return <img src="/favicon.svg" alt="" aria-hidden className={`rounded-xl shadow ${className}`} draggable={false} />
}
