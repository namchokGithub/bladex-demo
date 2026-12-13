import { useState } from 'react'
import { ClipboardList, LayoutDashboard, LogOut, PanelLeftClose, PanelLeftOpen, ShieldCheck, Swords } from 'lucide-react'
import { Link, Outlet, useNavigate, useSearchParams } from 'react-router'
import { ResetDemoButton } from '@/components/ResetDemoButton'
import { buttonVariants, Button } from '@/components/ui/button'
import { setRole } from '@/demo/service'
import type { DemoRole } from '@/demo/types'
import { useDemo } from '@/demo/use-demo'
import { cn } from '@/lib/utils'
import { Brand } from './Brand'
import { SkipLink } from './SkipLink'

const adminNavigation = [
  { section: 'overview', label: 'ภาพรวม', icon: LayoutDashboard },
  { section: 'registrations', label: 'ผู้สมัคร', icon: ClipboardList },
  { section: 'results', label: 'ผลการแข่งขัน', icon: Swords },
] as const

export type AdminSection = typeof adminNavigation[number]['section']

export function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [roleError, setRoleError] = useState(false)
  const [searchParams] = useSearchParams()
  const { role } = useDemo()
  const navigate = useNavigate()
  const isAdmin = role === 'admin'
  const tournament = searchParams.get('tournament')
  const activeSection = adminNavigation.find(({ section }) => section === searchParams.get('section')) ?? adminNavigation[0]
  const toggleLabel = sidebarOpen ? 'ย่อเมนูผู้จัด' : 'ขยายเมนูผู้จัด'
  const ToggleIcon = sidebarOpen ? PanelLeftClose : PanelLeftOpen

  function switchRole(nextRole: DemoRole) {
    const result = setRole(nextRole)
    setRoleError(!result.ok)
    if (result.ok && nextRole === 'customer') void navigate('/', { replace: true })
  }

  return (
    <div className="min-h-svh">
      <SkipLink />
      <header className="border-b bg-card">
        <div className="page-container flex min-h-16 items-center gap-3 md:min-h-18">
          {isAdmin && (
            <Button
              aria-controls="admin-navigation"
              aria-expanded={sidebarOpen}
              aria-label={toggleLabel}
              className="size-11 shrink-0 px-0"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              variant="secondary"
            >
              <ToggleIcon size={20} aria-hidden="true" />
            </Button>
          )}
          <Brand to={isAdmin ? '/admin' : '/'} />
          {isAdmin ? (
            <Button variant="secondary" className="ms-auto shrink-0 px-3" onClick={() => switchRole('customer')}>
              <LogOut size={16} aria-hidden="true" />
              โหมดผู้เล่น
            </Button>
          ) : (
            <Link to="/" className={buttonVariants('secondary', 'ms-auto shrink-0 px-3')}>กลับหน้าแรก</Link>
          )}
        </div>
      </header>
      <div className="page-container flex flex-col gap-6 py-6 md:flex-row md:gap-8 md:py-8">
        {isAdmin && (
          <nav
            id="admin-navigation"
            aria-label="เมนูผู้จัด"
            className={cn(
              'shrink-0 rounded-xl border bg-card p-2 shadow-sm md:self-start',
              sidebarOpen ? 'md:w-56' : 'hidden md:block md:w-16',
            )}
          >
            <ul className={cn('grid gap-1', sidebarOpen && 'grid-cols-3 md:grid-cols-1')}>
              {adminNavigation.map(({ section, label, icon: Icon }) => {
                const params = new URLSearchParams()
                if (section !== 'overview') params.set('section', section)
                if (tournament) params.set('tournament', tournament)

                return (
                  <li key={section}>
                    <Link
                      to={{ pathname: '/admin', search: params.toString() }}
                      aria-current={section === activeSection.section ? 'page' : undefined}
                      title={sidebarOpen ? undefined : label}
                      className={cn(
                        'flex min-h-11 items-center justify-center gap-2 rounded-lg px-1 py-1 text-center text-xs font-semibold text-secondary-text hover:bg-secondary hover:text-primary aria-[current=page]:bg-primary-soft aria-[current=page]:text-primary md:text-sm',
                        sidebarOpen ? 'flex-col md:flex-row md:justify-start md:px-3' : 'px-0',
                      )}
                    >
                      <Icon size={18} aria-hidden="true" />
                      <span className={sidebarOpen ? undefined : 'sr-only'}>{label}</span>
                    </Link>
                  </li>
                )
              })}
            </ul>
          </nav>
        )}
        <main id="main-content" tabIndex={-1} className="min-w-0 flex-1">
          {roleError && <p role="alert" className="mb-4 rounded-lg bg-accent-soft p-3 text-sm text-accent-hover">สลับโหมดไม่ได้ กรุณาลองอีกครั้ง</p>}
          {isAdmin ? (
            <Outlet context={activeSection.section} />
          ) : (
            <section className="mx-auto max-w-xl space-y-4 rounded-xl border bg-card p-6 sm:p-8">
              <div className="grid size-11 place-items-center rounded-lg bg-primary-soft text-primary">
                <ShieldCheck size={22} aria-hidden="true" />
              </div>
              <h1 className="text-2xl font-bold">โหมดผู้จัด</h1>
              <p className="text-sm text-secondary-text">สลับโหมดเพื่อดูใบสมัครและจัดการประกาศของการแข่งขันในเดโม</p>
              <Button onClick={() => switchRole('admin')}>เข้าสู่โหมดผู้จัด</Button>
            </section>
          )}
        </main>
      </div>
      <footer className="page-container flex justify-end border-t py-4">
        <ResetDemoButton />
      </footer>
    </div>
  )
}
