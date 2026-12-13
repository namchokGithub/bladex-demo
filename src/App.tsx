import { Link, Route, Routes } from 'react-router'
import { cn } from '@/lib/utils'

const headingClass = 'font-black tracking-tight text-balance'

function HomePage() {
  return (
    <main className="mx-auto flex min-h-svh max-w-5xl items-center px-6 py-16 sm:px-12">
      <section className="border-l-4 border-primary ps-5 sm:ps-8">
        <h1 className={cn(headingClass, 'text-5xl sm:text-7xl')}>BladeX Demo</h1>
        <p className="mt-4 max-w-md text-base leading-relaxed text-muted-foreground sm:text-lg">
          เดโมระบบจัดการแข่งขัน Beyblade X และ Card Games
        </p>
      </section>
    </main>
  )
}

function NotFoundPage() {
  return (
    <main className="mx-auto max-w-5xl px-6 py-16 sm:px-12">
      <h1 className={cn(headingClass, 'text-3xl')}>ไม่พบหน้านี้</h1>
      <Link
        className="mt-5 inline-block rounded-sm font-semibold text-primary underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
        to="/"
      >
        กลับหน้าแรก
      </Link>
    </main>
  )
}

export function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}
