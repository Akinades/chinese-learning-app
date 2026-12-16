import { NavLink, Navigate, Outlet, useLocation } from 'react-router-dom'
import { usePinyin } from '../../lib/pinyinPref'
import { displayName } from '../../lib/api'
import { useAuth } from './AuthContext'
import { Languages, BookOpen, Gamepad2, House, Layers, LogOut, UserRound, Users, type LucideIcon } from 'lucide-react'
import { DragonIcon } from '../../components/art'
import Menu, { MenuDivider, MenuItem } from '../../components/Menu'

const TABS: { to: string; label: string; icon: LucideIcon; end?: boolean }[] = [
  { to: '/', label: 'หน้าแรก', icon: House, end: true },
  { to: '/lessons', label: 'บทเรียน', icon: BookOpen },
  { to: '/decks', label: 'คำศัพท์', icon: Layers },
  { to: '/games', label: 'เกม', icon: Gamepad2 },
]
const topLink = ({ isActive }: { isActive: boolean }) =>
  `flex items-center gap-2 whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold transition ${isActive ? 'bg-white text-vermilion shadow' : 'text-white/85 hover:bg-white/15 hover:text-white'}`
const bottomLink = ({ isActive }: { isActive: boolean }) =>
  `flex flex-1 flex-col items-center gap-0.5 rounded-2xl py-1.5 text-[11px] font-semibold transition ${isActive ? 'text-vermilion' : 'text-ink/45'}`

export default function ProtectedLayout() {
  const { signedIn, isAdmin, user, signOut } = useAuth()
  const loc = useLocation()
  if (!signedIn) return <Navigate to="/login" replace />

  const display = displayName(user)
  const pinyinPref = usePinyin()
  return (
    <div className="relative z-10 flex min-h-screen flex-col">
      <header className="sticky top-0 z-30 bg-gradient-to-r from-[#b3202a] via-vermilion to-[#c4262f] shadow-lg shadow-vermilion/20">
        <nav className="mx-auto flex max-w-5xl items-center gap-2 px-4 py-2.5">
          <NavLink to="/" className="mr-2 flex items-center gap-2.5">
            <DragonIcon className="h-10 w-10" />
            <span className="font-brush text-2xl text-white">学中文</span>
          </NavLink>
          <div className="hidden items-center gap-1 sm:flex">
            {TABS.map((t) => (
              <NavLink key={t.to} to={t.to} end={t.end} className={topLink}><t.icon size={17} />{t.label}</NavLink>
            ))}
          </div>
          <div className="ml-auto flex items-center gap-3 text-sm text-white">
            <Menu width={230} trigger={({ ref, ...p }, open) => (
              <button ref={ref} {...p} className={`flex items-center gap-2 rounded-full border border-white/40 py-1 pl-1 pr-3 transition hover:bg-white/15 ${open ? 'bg-white/20' : ''}`}>
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gold font-bold uppercase text-ink">{display[0]}</span>
                <span className="hidden max-w-32 truncate sm:inline">{display}</span>
                <span className={`text-xs transition-transform ${open ? 'rotate-180' : ''}`}>▾</span>
              </button>
            )}>
              <div className="px-4 py-2">
                <p className="truncate font-semibold text-ink">{display}</p>
                <p className="text-xs text-ink/50">{isAdmin ? 'ผู้ดูแลระบบ' : 'ผู้เรียน'}</p>
              </div>
              <MenuDivider />
              <MenuItem to="/profile"><UserRound size={16} className="mr-2 inline -mt-0.5" />โปรไฟล์</MenuItem>
              <MenuItem to="/games"><Gamepad2 size={16} className="mr-2 inline -mt-0.5" />เกมฝึกภาษา</MenuItem>
              <MenuItem keepOpen onClick={pinyinPref.toggle}>
                <span className="flex items-center justify-between gap-3">
                  <span className="flex items-center"><Languages size={16} className="mr-2 -mt-0.5" />แสดงพินอิน</span>
                  <span aria-hidden className={`relative h-6 w-10 shrink-0 rounded-full transition ${pinyinPref.show ? 'bg-vermilion' : 'bg-ink/20'}`}>
                    <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${pinyinPref.show ? 'left-[1.2rem]' : 'left-0.5'}`} />
                  </span>
                </span>
              </MenuItem>
              {isAdmin && <MenuItem to="/admin/users"><Users size={16} className="mr-2 inline -mt-0.5" />จัดการผู้ใช้</MenuItem>}
              <MenuDivider />
              <MenuItem onClick={signOut} danger><LogOut size={16} className="mr-2 inline -mt-0.5" />ออกจากระบบ</MenuItem>
            </Menu>
          </div>
        </nav>
      </header>
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 pb-28 pt-6 sm:pb-10 sm:pt-8">
        <div key={loc.pathname} className="animate-rise"><Outlet /></div>
      </main>
      <nav aria-label="เมนูหลัก" data-mobile-nav className="fixed inset-x-3 bottom-3 z-30 flex gap-1 rounded-3xl bg-white/90 p-1.5 shadow-2xl shadow-ink/20 ring-1 ring-black/5 backdrop-blur sm:hidden">
        {TABS.map((t) => (
          <NavLink key={t.to} to={t.to} end={t.end} className={bottomLink}>
            {({ isActive }) => (<><span className={`flex h-8 w-14 items-center justify-center rounded-full transition ${isActive ? 'bg-vermilion/10' : ''}`}><t.icon size={20} strokeWidth={isActive ? 2.4 : 2} /></span>{t.label}</>)}
          </NavLink>
        ))}
      </nav>
    </div>
  )
}
