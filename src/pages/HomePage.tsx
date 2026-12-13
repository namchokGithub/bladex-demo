import { ArrowRight, CalendarDays } from 'lucide-react'
import { Link } from 'react-router'
import { buttonVariants } from '@/components/ui/button'

export function HomePage() {
  return (
    <section className="rounded-xl border bg-card px-5 py-9 shadow-sm sm:px-10 sm:py-14">
      <div className="border-s-4 border-primary ps-5 sm:ps-7">
        <h1 className="max-w-2xl text-3xl font-bold leading-tight text-balance sm:text-5xl">
          การแข่งขัน BladeX
        </h1>
        <p className="mt-3 max-w-lg text-base text-secondary-text sm:text-lg">
          ค้นหางาน Beyblade X และ Card Games ดูตาราง และเลือกรอบแข่งขัน
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link to="/tournaments" className={buttonVariants()}>
            ดูการแข่งขัน
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
          <Link to="/schedule" className={buttonVariants('secondary')}>
            <CalendarDays size={16} aria-hidden="true" />
            ตารางแข่ง
          </Link>
        </div>
      </div>
    </section>
  )
}
