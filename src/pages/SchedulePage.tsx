import { ChevronLeft, ChevronRight, MapPin } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { Link, useSearchParams } from 'react-router'
import { SessionTiming } from '@/components/SessionTiming'
import { Button } from '@/components/ui/button'
import { DEMO_NOW, matches, sessions, tournaments } from '@/demo/fixtures'
import { getMatchView } from '@/demo/service'
import { useDemo } from '@/demo/use-demo'
import { dateKey, formatDate, formatTime, isCalendarDate } from '@/lib/tournament-display'
import { cn } from '@/lib/utils'

const roundLabels = {
  quarterfinal: 'รอบก่อนรองชนะเลิศ',
  semifinal: 'รอบรองชนะเลิศ',
  final: 'รอบชิงชนะเลิศ',
}

function shiftDate(date: string, amount: number) {
  const time = new Date(date)
  time.setUTCDate(time.getUTCDate() + amount)
  return dateKey(time.toISOString())
}

export function SchedulePage() {
  const state = useDemo()
  const [params, setParams] = useSearchParams()
  const tournament = tournaments.find((event) => event.id === params.get('tournament'))
  const dateParam = params.get('date')
  const date = isCalendarDate(dateParam) ? dateParam : dateKey(tournament?.startsAt ?? DEMO_NOW)
  const selectedMatch = params.get('match')
  const selectedMatchRef = useRef<HTMLElement>(null)
  const inSchedule = (entry: { tournamentId: string; startsAt: string }) =>
    dateKey(entry.startsAt) === date && (!tournament || entry.tournamentId === tournament.id)
  const byTime = (first: { startsAt: string }, second: { startsAt: string }) =>
    Date.parse(first.startsAt) - Date.parse(second.startsAt)
  const scheduledSessions = sessions.filter(inSchedule).sort(byTime)
  const scheduledMatches = matches.filter(inSchedule).sort(byTime)

  useEffect(() => {
    const match = selectedMatchRef.current
    if (match) {
      match.focus({ preventScroll: true })
      match.scrollIntoView({ block: 'center' })
    }
  }, [selectedMatch])

  function selectDate(value: string) {
    const next = new URLSearchParams(params)
    if (isCalendarDate(value)) next.set('date', value)
    else next.delete('date')
    next.delete('match')
    setParams(next, { replace: true })
  }

  function selectTournament(value: string) {
    const next = new URLSearchParams(params)
    const event = tournaments.find((item) => item.id === value)
    if (event) {
      next.set('tournament', event.id)
      next.set('date', dateKey(event.startsAt))
    } else {
      next.delete('tournament')
    }
    next.delete('match')
    setParams(next, { replace: true })
  }

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">ตารางแข่ง</h1>
        <p className="mt-1 text-secondary-text">เวลารายงานตัวและคู่แข่งขันตามเวลาไทย</p>
      </header>

      <section aria-label="เลือกตารางแข่ง" className="flex flex-wrap items-end gap-3 rounded-xl border bg-card p-4 sm:p-5">
        <div className="flex flex-wrap items-end gap-2">
          <Button variant="secondary" className="size-11 px-0" aria-label="วันก่อนหน้า" onClick={() => selectDate(shiftDate(date, -1))}>
            <ChevronLeft size={20} aria-hidden="true" />
          </Button>
          <label className="flex min-w-0 flex-col gap-1 text-sm font-medium">
            เลือกวันที่
            <input type="date" value={date} onChange={(event) => selectDate(event.currentTarget.value)}
              className="min-h-11 rounded-lg border border-input bg-card px-3 py-2 text-sm" />
          </label>
          <Button variant="secondary" className="size-11 px-0" aria-label="วันถัดไป" onClick={() => selectDate(shiftDate(date, 1))}>
            <ChevronRight size={20} aria-hidden="true" />
          </Button>
        </div>
        <label className="flex min-w-0 flex-col gap-1 text-sm font-medium">
          การแข่งขัน
          <select value={tournament?.id ?? ''} onChange={(event) => selectTournament(event.currentTarget.value)}
            className="min-h-11 rounded-lg border border-input bg-card px-3 py-2 text-sm">
            <option value="">ทุกการแข่งขัน</option>
            {tournaments.map((event) => <option key={event.id} value={event.id}>{event.title}</option>)}
          </select>
        </label>
      </section>

      <section aria-labelledby="schedule-date" className="space-y-4">
        <h2 id="schedule-date" aria-live="polite" className="text-xl font-bold">{formatDate(date)}</h2>
        {scheduledSessions.length > 0 && (
          <section aria-labelledby="session-list" className="space-y-2">
            <h3 id="session-list" className="font-semibold">รอบแข่งขัน</h3>
            {scheduledSessions.map((session) => {
              const event = tournaments.find((item) => item.id === session.tournamentId)
              if (!event) return null

              return (
                <article key={session.id} className="space-y-2 rounded-xl border bg-card p-4">
                  <h4 className="font-semibold">
                    <Link to={`/tournaments/${event.id}?tab=schedule`} className="rounded text-primary hover:underline">{event.title}</Link>
                    {' · '}{session.label}
                  </h4>
                  <SessionTiming session={session} />
                </article>
              )
            })}
          </section>
        )}
        {scheduledMatches.length > 0 && (
          <section aria-labelledby="match-list" className="space-y-2">
            <h3 id="match-list" className="font-semibold">คู่แข่งขัน</h3>
            {scheduledMatches.map((match) => {
              const view = getMatchView(state, match.id)
              if (!view) return null

              const competitors = view.sides.map((side) => side.kind === 'player'
                ? side.player.name : `รอผู้ชนะ ${side.sourceLabel}`)
              const event = tournaments.find((item) => item.id === match.tournamentId)
              const inProgress = view.sides.every((side) => side.kind === 'player') &&
                Date.parse(match.startsAt) <= Date.parse(DEMO_NOW)
              const status = view.result ? 'จบแล้ว' : inProgress ? 'กำลังแข่ง' : 'รอแข่ง'
              return (
                <article key={match.id} ref={selectedMatch === match.id ? selectedMatchRef : undefined}
                  tabIndex={selectedMatch === match.id ? -1 : undefined}
                  className={cn('space-y-1 rounded-xl border bg-card p-4',
                  selectedMatch === match.id && 'border-primary bg-primary-soft')}>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-secondary-text">
                    <span>{event?.title} · {roundLabels[match.round]} · {match.label}</span>
                    <span className="rounded-full bg-secondary px-2.5 py-1 text-xs font-semibold">{status}</span>
                  </div>
                  <h4 className="font-bold">{competitors.join(' พบ ')}</h4>
                  <p className="inline-flex items-center gap-2 text-sm text-secondary-text">
                    <MapPin size={15} aria-hidden="true" /> สนาม {match.station} · {formatTime(match.startsAt)}
                    {view.result && <span className="font-semibold text-foreground">ผล {view.result.scores.join('–')}</span>}
                  </p>
                </article>
              )
            })}
          </section>
        )}
        {scheduledSessions.length === 0 && scheduledMatches.length === 0 && (
          <div className="rounded-xl border bg-card p-6">
            <p className="font-semibold">ไม่มีการแข่งขันในวันที่เลือก</p>
            <p className="mt-1 text-sm text-secondary-text">ลองเลือกวันอื่นเพื่อดูรอบและคู่แข่งขัน</p>
          </div>
        )}
      </section>
    </div>
  )
}
