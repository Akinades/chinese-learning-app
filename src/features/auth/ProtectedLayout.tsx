import { NavLink, Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from './AuthContext'
import { CloudDivider, Seal } from '../../components/art'
import Menu, { MenuDivider, MenuItem } from '../../components/Menu'

const link = ({ isActive }: { isActive: boolean }) =>
  `rounded-md px-3 py-1.5 text-sm font-semibold transition ${isActive ? 'bg-white/20 text-white' : 'text-white/80 hover:bg-white/10 hover:text-white'}`

export default function ProtectedLayout() {
  const { signedIn, isAdmin, user, signOut } = useAuth()
  const loc = useLocation()
  if (!signedIn) return <Navigate to="/login" replace />

  return (
    <div className="relative z-10 flex min-h-screen flex-col">
      <header className="border-b-4 border-gold bg-vermilion shadow-md">
        <nav className="mx-auto flex max-w-5xl flex-wrap items-center gap-1 px-4 py-2.5">
          <NavLink to="/" className="mr-3 flex items-center gap-2">
            <Seal className="h-9 w-9 text-xl" />
            <span className="font-brush text-2xl text-white">学中文</span>
          </NavLink>
          <NavLink to="/" end className={link}>หน้าแรก</NavLink>
          <NavLink to="/decks" className={link}>ชุดคำศัพท์</NavLink>
          <NavLink to="/lessons" className={link}>บทเรียน</NavLink>
          <NavLink to="/games" className={link}>เกม</NavLink>
          <div className="ml-auto flex items-center gap-3 text-sm text-white">
            <Menu width={230} trigger={({ ref, ...p }, open) => (
              <button ref={ref} {...p} className={`flex items-center gap-2 rounded-full border border-white/40 py-1 pl-1 pr-3 transition hover:bg-white/15 ${open ? 'bg-white/20' : ''}`}>
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gold font-bold uppercase text-ink">{(user?.email ?? '?')[0]}</span>
                <span className="hidden max-w-32 truncate sm:inline">{user?.email}</span>
                <span className={`text-xs transition-transform ${open ? 'rotate-180' : ''}`}>▾</span>
              </button>
            )}>
              <div className="px-4 py-2">
                <p className="truncate font-semibold text-ink">{user?.email}</p>
                <p className="text-xs text-ink/50">{isAdmin ? 'ผู้ดูแลระบบ' : 'ผู้เรียน'}</p>
              </div>
              <MenuDivider />
              <MenuItem to="/achievements">🏅 ตราความสำเร็จ</MenuItem>
              <MenuItem to="/games">🎮 เกมฝึกภาษา</MenuItem>
              {isAdmin && <MenuItem to="/admin/users">👥 จัดการผู้ใช้</MenuItem>}
              <MenuDivider />
              <MenuItem onClick={signOut} danger>↩ ออกจากระบบ</MenuItem>
            </Menu>
          </div>
        </nav>
      </header>
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8">
        <div key={loc.pathname} className="animate-rise"><Outlet /></div>
      </main>
      <footer className="mt-8">
        <CloudDivider />
        <p className="pb-4 text-center font-hanzi text-sm text-ink/50">学而时习之，不亦说乎？</p>
      </footer>
    </div>
  )
}
