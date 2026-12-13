import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useOutletContext, useSearchParams } from 'react-router'
import { RegistrationTable } from '@/components/admin/RegistrationTable'
import { TournamentStatusBadge } from '@/components/TournamentCard'
import { Button, buttonVariants } from '@/components/ui/button'
import { sessions, tournaments } from '@/demo/fixtures'
import { getAdminRegistrationRows, getPendingMatchCount, getSessionAvailability, getTournamentView, updateAnnouncement } from '@/demo/service'
import type { TournamentView } from '@/demo/service'
import { useDemo } from '@/demo/use-demo'
import type { AdminSection } from '@/layouts/AdminLayout'
import { formatDate, tournamentScheduleLink } from '@/lib/tournament-display'

function AnnouncementForm({ event }: { event: TournamentView }) {
  const [draft, setDraft] = useState(event.announcement)
  const [feedback, setFeedback] = useState<'saved' | 'error' | null>(null)

  function submitAnnouncement(form: FormEvent<HTMLFormElement>) {
    form.preventDefault()
    const result = updateAnnouncement(event.id, draft)
    if (result.ok) setDraft(result.value)
    setFeedback(result.ok ? 'saved' : 'error')
  }

  return (
    <section aria-labelledby="admin-announcement-title" className="rounded-xl border bg-card p-4 shadow-sm sm:p-5">
      <h2 id="admin-announcement-title" className="text-xl font-bold">ประกาศการแข่งขัน</h2>
      <form onSubmit={submitAnnouncement} className="mt-3 space-y-3">
        <label className="flex flex-col gap-1 text-sm font-medium">
          ข้อความประกาศ
          <textarea rows={4} value={draft} onChange={(event) => { setDraft(event.currentTarget.value); setFeedback(null) }}
            className="min-h-24 w-full resize-y rounded-lg border border-input bg-card px-3 py-2 text-sm" />
        </label>
        <div className="flex flex-wrap items-center gap-3">
          <Button type="submit">บันทึกประกาศ</Button>
          {feedback === 'saved' && <p role="status" className="text-sm font-medium text-primary-hover">บันทึกประกาศแล้ว</p>}
          {feedback === 'error' && <p role="alert" className="text-sm text-accent-hover">บันทึกประกาศไม่ได้ กรุณาลองอีกครั้ง</p>}
        </div>
      </form>
    </section>
  )
}

export function AdminPage() {
  const state = useDemo()
  const section = useOutletContext<AdminSection>()
  const [params, setParams] = useSearchParams()
  const selected = tournaments.find(({ id }) => id === params.get('tournament'))
  const event = selected && getTournamentView(state, selected)
  const eventSessions = event ? sessions.filter((session) => session.tournamentId === event.id) : []
  const pendingMatches = event ? getPendingMatchCount(state, event.id) : 0

  function selectTournament(value: string) {
    const next = new URLSearchParams()
    if (section !== 'overview') next.set('section', section)
    if (value) next.set('tournament', value)
    setParams(next, { replace: true })
  }

  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">จัดการการแข่งขัน</h1>
      </header>
      <section aria-label="เลือกงานที่จัดการ" className="rounded-xl border bg-card p-4 sm:p-5">
        <label className="flex max-w-md flex-col gap-1 text-sm font-medium">
          เลือกการแข่งขัน
          <select value={event?.id ?? ''} onChange={(change) => selectTournament(change.currentTarget.value)}
            className="min-h-11 w-full rounded-lg border border-input bg-card px-3 text-sm">
            <option value="">เลือกงานจากรายการ</option>
            {tournaments.map((tournament) => <option key={tournament.id} value={tournament.id}>{tournament.title}</option>)}
          </select>
        </label>
        {event && (
          <div className="mt-4 space-y-3 border-t pt-4">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-lg font-bold">{event.title}</h2>
              <TournamentStatusBadge status={event.listingStatus} />
            </div>
            <p className="text-sm text-secondary-text">{formatDate(event.startsAt)} · {event.venue}</p>
            <dl className="grid grid-cols-2 gap-2 text-sm">
              <div className="rounded-lg bg-primary-soft p-3">
                <dt className="text-secondary-text">ยอดสมัครทั้งหมด</dt>
                <dd className="text-lg font-bold text-primary-active">{event.availability.registered}/{event.availability.capacity} คน</dd>
              </div>
              <div className="rounded-lg bg-secondary p-3">
                <dt className="text-secondary-text">คู่ที่รอผล</dt>
                <dd className="text-lg font-bold">{pendingMatches} คู่</dd>
              </div>
            </dl>
          </div>
        )}
      </section>

      {event && section === 'overview' && (
        <>
          <section aria-labelledby="admin-session-counts" className="rounded-xl border bg-card p-4 shadow-sm sm:p-5">
            <h2 id="admin-session-counts" className="text-xl font-bold">ยอดสมัครแยกตามรอบ</h2>
            <ul className="mt-3 divide-y">
              {eventSessions.map((session) => {
                const availability = getSessionAvailability(state, session.id)
                if (!availability) return null

                return (
                  <li key={session.id} className="flex flex-wrap justify-between gap-2 py-3">
                    <span className="font-semibold">{session.label}</span>
                    <span className="text-sm text-secondary-text">
                      {availability.registered}/{availability.capacity} คน · {availability.remaining ? `เหลือ ${availability.remaining} ที่` : 'เต็ม'}
                    </span>
                  </li>
                )
              })}
            </ul>
          </section>
          <AnnouncementForm key={event.id} event={event} />
        </>
      )}
      {event && section === 'registrations' && (
        <RegistrationTable registrations={getAdminRegistrationRows(state, event.id)} sessions={eventSessions} />
      )}
      {event && section === 'results' && (
        <section className="space-y-3 rounded-xl border bg-card p-4 shadow-sm sm:p-5">
          <h2 className="text-xl font-bold">ผลการแข่งขัน</h2>
          <Link to={tournamentScheduleLink(event)} className={buttonVariants('secondary')}>
            ดูตารางและผลการแข่งขัน
          </Link>
        </section>
      )}
    </div>
  )
}
