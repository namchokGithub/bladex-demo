import { House, ShieldCheck, Swords, Trophy, UserRound } from 'lucide-react'
import { Link, NavLink, Outlet } from 'react-router'
import { ResetDemoButton } from '@/components/ResetDemoButton'
import { buttonVariants } from '@/components/ui/button'
import { Brand } from './Brand'
import { SkipLink } from './SkipLink'

const customerNavigation = [
  { to: '/', label: 'หน้าแรก', icon: House },
  { to: '/tournaments', label: 'การแข่งขัน', icon: Swords },
  { to: '/rankings', label: 'อันดับ', icon: Trophy },
  { to: '/players/BX-017', label: 'โปรไฟล์', icon: UserRound },
]

function CustomerNavigation({ mobile = false }: { mobile?: boolean }) {
  return (
    <nav
      aria-label="เมนูผู้เล่น"
      className={mobile
        ? 'customer-bottom-nav fixed inset-x-0 bottom-0 z-20 border-t bg-card md:hidden'
        : 'hidden md:block'}
    >
      <ul className={mobile ? 'grid grid-cols-4 gap-1 px-2 py-2' : 'flex items-center gap-1.5'}>
        {customerNavigation.map(({ to, label, icon: Icon }) => (
          <li key={to}>
            <NavLink
              end={to === '/'}
              to={to}
              className={mobile
                ? 'flex min-h-12 flex-col items-center justify-center gap-1 rounded-lg px-1 py-1 text-center text-xs font-medium text-secondary-text hover:text-primary aria-[current=page]:bg-primary-soft aria-[current=page]:text-primary'
                : 'inline-flex min-h-11 items-center gap-2 rounded-lg px-3 text-sm font-semibold whitespace-nowrap text-secondary-text hover:bg-secondary hover:text-primary aria-[current=page]:bg-primary-soft aria-[current=page]:text-primary'}
            >
              <Icon size={mobile ? 20 : 16} aria-hidden="true" />
              {label}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}

export function CustomerLayout() {
  return (
    <div className="customer-shell min-h-svh">
      <SkipLink />
      <header className="border-b bg-card">
        <div className="page-container flex min-h-16 items-center justify-between gap-4 md:min-h-18">
          <Brand />
          <CustomerNavigation />
          <Link to="/admin" className={buttonVariants('secondary', 'shrink-0 px-3')}>
            <ShieldCheck size={16} aria-hidden="true" />
            โหมดผู้จัด
          </Link>
        </div>
      </header>
      <main id="main-content" tabIndex={-1} className="page-container py-6 sm:py-10">
        <Outlet />
      </main>
      <footer className="page-container flex justify-end border-t py-4">
        <ResetDemoButton />
      </footer>
      <CustomerNavigation mobile />
    </div>
  )
}
