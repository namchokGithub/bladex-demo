import { ArrowLeft, CalendarDays, MapPin } from 'lucide-react'
import { Link, useParams, useSearchParams } from 'react-router'
import { RegistrationActions } from '@/components/RegistrationDetails'
import { SessionTiming } from '@/components/SessionTiming'
import { TournamentCover, TournamentStatusBadge } from '@/components/TournamentCard'
import { buttonVariants } from '@/components/ui/button'
import { DEMO_PLAYER_ID, matches, sessions, tournaments } from '@/demo/fixtures'
import { getOwnRegistrations, getSessionAvailability, getTournamentEntrants, getTournamentView } from '@/demo/service'
import { useDemo } from '@/demo/use-demo'
import { formatDate, formatFee, formatTime, gameLabels, matchViewLink, tournamentScheduleLink } from '@/lib/tournament-display'
import { cn } from '@/lib/utils'

const sections = [
  { id: 'overview', label: 'ภาพรวม' },
  { id: 'schedule', label: 'รอบและตารางแข่ง' },
  { id: 'entrants', label: 'ผู้เข้าแข่งขัน' },
] as const

export function TournamentDetailsPage() {
  const state = useDemo()
  const { tournamentId } = useParams()
  const [params] = useSearchParams()
  const tournament = tournaments.find((event) => event.id === tournamentId)

  if (!tournament) {
    return (
      <section className="rounded-xl border bg-card p-6">
        <h1 className="text-2xl font-bold">ไม่พบการแข่งขัน</h1>
        <Link to="/tournaments" className={buttonVariants('secondary', 'mt-4')}>ดูการแข่งขันทั้งหมด</Link>
      </section>
    )
  }

  const event = getTournamentView(state, tournament)
  const detailsPath = `/tournaments/${event.id}`
  const activeSection = sections.find((section) => section.id === params.get('tab'))?.id ?? 'overview'
  const eventSessions = sessions.filter((session) => session.tournamentId === event.id)
  const entrants = getTournamentEntrants(state, event.id)
  const ownRegistration = getOwnRegistrations(state, DEMO_PLAYER_ID).find((entry) => entry.tournamentId === event.id)
  const canRegister = state.role === 'customer' && event.listingStatus === 'registration-open' && !ownRegistration
  const hasMatches = matches.some((match) => match.tournamentId === event.id)

  return (
    <div className="space-y-5">
      <Link to="/tournaments" className="inline-flex min-h-11 items-center gap-2 rounded-lg px-2 text-sm font-medium text-primary hover:bg-primary-soft">
        <ArrowLeft size={16} aria-hidden="true" /> การแข่งขันทั้งหมด
      </Link>
      <header className="overflow-hidden rounded-xl border bg-card shadow-sm">
        <TournamentCover gameId={event.gameId} className="aspect-[2/1] max-h-60 sm:aspect-[3/1]" eager />
        <div className="space-y-3 p-5 sm:p-7">
          <div className="flex flex-wrap items-center gap-2">
            <TournamentStatusBadge status={event.listingStatus} />
            <span className="text-sm font-medium text-secondary-text">{gameLabels[event.gameId]}</span>
          </div>
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{event.title}</h1>
          <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-secondary-text">
            <li className="inline-flex items-center gap-2"><CalendarDays size={16} aria-hidden="true" />{formatDate(event.startsAt)}</li>
            <li className="inline-flex items-center gap-2"><MapPin size={16} aria-hidden="true" />{event.venue}</li>
            <li>ค่าสมัคร <strong className="text-foreground">{formatFee(event.feeThb)}</strong></li>
            <li>ผู้สมัคร {event.availability.registered}/{event.availability.capacity} คน</li>
          </ul>
          {event.announcement && (
            <p className="rounded-lg bg-primary-soft px-3 py-2 text-sm text-primary-active">{event.announcement}</p>
          )}
        </div>
      </header>

      <nav aria-label="รายละเอียดการแข่งขัน" className="flex flex-wrap gap-1 border-b">
        {sections.map((section) => (
          <Link key={section.id} to={section.id === 'overview' ? detailsPath : `${detailsPath}?tab=${section.id}`}
            aria-current={section.id === activeSection ? 'page' : undefined}
            className="inline-flex min-h-11 items-center rounded-t-lg border-b-2 border-transparent px-3 text-sm font-semibold text-secondary-text hover:bg-secondary aria-[current=page]:border-primary aria-[current=page]:bg-primary-soft aria-[current=page]:text-primary">
            {section.label}
          </Link>
        ))}
        {hasMatches && (
          <>
            <Link to={matchViewLink(event.id, 'matches')}
              className="inline-flex min-h-11 items-center rounded-t-lg px-3 text-sm font-semibold text-secondary-text hover:bg-secondary">
              คู่แข่งขันและผล
            </Link>
            <Link to={matchViewLink(event.id, 'bracket')}
              className="inline-flex min-h-11 items-center rounded-t-lg px-3 text-sm font-semibold text-secondary-text hover:bg-secondary">
              สายแข่ง
            </Link>
          </>
        )}
      </nav>

      {activeSection === 'overview' && (
        <section aria-labelledby="event-overview" className="rounded-xl border bg-card p-5 sm:p-7">
          <h2 id="event-overview" className="text-xl font-bold">ข้อมูลการแข่งขัน</h2>
          <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-2">
            <div><dt className="font-semibold">ผู้จัดการแข่งขัน</dt><dd className="mt-1 text-secondary-text">{event.organizer}</dd></div>
            {event.registrationClosesAt && (
              <div><dt className="font-semibold">ปิดรับสมัคร</dt>
                <dd className="mt-1 text-secondary-text">{formatDate(event.registrationClosesAt)} เวลา {formatTime(event.registrationClosesAt)}</dd>
              </div>
            )}
            <div><dt className="font-semibold">คุณสมบัติผู้สมัคร</dt><dd className="mt-1 text-secondary-text">{event.eligibility}</dd></div>
            <div><dt className="font-semibold">รางวัล</dt><dd className="mt-1 text-secondary-text">{event.prizes}</dd></div>
            <div className="sm:col-span-2"><dt className="font-semibold">กติกาและการเตรียมตัว</dt><dd className="mt-1 text-secondary-text">{event.rules}</dd></div>
          </dl>
          <Link to={`${detailsPath}?tab=schedule`} className={buttonVariants('secondary', 'mt-5')}>
            ดูรอบและเวลาแข่งขัน
          </Link>
        </section>
      )}

      {activeSection === 'schedule' && (
        <section aria-labelledby="event-schedule" className="space-y-3">
          <h2 id="event-schedule" className="text-xl font-bold">รอบแข่งขัน</h2>
          {eventSessions.map((session) => {
            const availability = getSessionAvailability(state, session.id)
            if (!availability) return null

            return (
              <article key={session.id} className="space-y-3 rounded-xl border bg-card p-4 sm:p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-bold">{session.label}</h3>
                  <div className="flex items-center gap-2 text-sm">
                    <span className="text-secondary-text">{availability.registered}/{availability.capacity} คน</span>
                    <span className={cn('rounded-full px-2.5 py-1 text-xs font-semibold',
                      availability.remaining > 0 ? 'bg-primary-soft text-primary-hover' : 'bg-accent-soft text-accent-hover')}>
                      {availability.remaining > 0 ? `เหลือ ${availability.remaining} ที่` : 'เต็ม'}
                    </span>
                  </div>
                </div>
                <SessionTiming session={session} />
                {canRegister && availability.remaining > 0 && (
                  <Link to={`${detailsPath}/register?session=${session.id}`} className={buttonVariants('secondary')}>
                    สมัคร{session.label}
                  </Link>
                )}
              </article>
            )
          })}
          {event.listingStatus === 'completed' && hasMatches
            ? <Link to={matchViewLink(event.id, 'matches')} className={buttonVariants('secondary')}>ดูผลการแข่งขัน</Link>
            : <Link to={tournamentScheduleLink(event)} className={buttonVariants('secondary')}>เปิดตารางแข่ง</Link>}
        </section>
      )}

      {activeSection === 'entrants' && (
        <section aria-labelledby="event-entrants" className="rounded-xl border bg-card p-5 sm:p-7">
          <h2 id="event-entrants" className="text-xl font-bold">ผู้เข้าแข่งขัน {entrants.length} คน</h2>
          {entrants.length > 0 ? (
            <ul className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
              {entrants.map(({ id, name }) => <li key={id} className="rounded-lg bg-secondary px-3 py-2 text-sm font-medium">{name}</li>)}
            </ul>
          ) : <p className="mt-2 text-secondary-text">ยังไม่มีผู้เข้าแข่งขัน</p>}
        </section>
      )}

      {(ownRegistration || canRegister) && (
        <RegistrationActions>
          <Link to={ownRegistration
            ? `/players/${ownRegistration.playerId}?registration=${encodeURIComponent(ownRegistration.id)}`
            : `${detailsPath}/register`} className={buttonVariants()}>
            {ownRegistration ? 'ดูใบยืนยันของฉัน' : 'สมัครแข่งขัน'}
          </Link>
        </RegistrationActions>
      )}
    </div>
  )
}
