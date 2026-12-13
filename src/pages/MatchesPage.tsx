import { useEffect, useRef } from 'react'
import { Link, useParams, useSearchParams } from 'react-router'
import { MatchCard } from '@/components/MatchCard'
import { buttonVariants } from '@/components/ui/button'
import { tournaments } from '@/demo/fixtures'
import { getTournamentMatches } from '@/demo/service'
import { useDemo } from '@/demo/use-demo'
import { matchViewLink } from '@/lib/tournament-display'

const statusOptions = [
  { value: 'scheduled', label: 'รอแข่ง' },
  { value: 'in-progress', label: 'กำลังแข่ง' },
  { value: 'completed', label: 'จบแล้ว' },
] as const

export function MatchesPage() {
  const state = useDemo()
  const { tournamentId } = useParams()
  const [params, setParams] = useSearchParams()
  const tournament = tournaments.find(({ id }) => id === tournamentId)
  const activeMatch = params.get('match')
  const status = statusOptions.find(({ value }) => value === params.get('status'))?.value ?? ''
  const selectedCard = useRef<HTMLElement>(null)

  useEffect(() => {
    const card = selectedCard.current
    if (card) {
      card.focus({ preventScroll: true })
      card.scrollIntoView({ block: 'center' })
    }
  }, [activeMatch])

  if (!tournament) {
    return (
      <section className="space-y-3 rounded-xl border bg-card p-5">
        <h1 className="text-2xl font-bold">ไม่พบการแข่งขัน</h1>
        <Link to="/tournaments" className={buttonVariants('secondary')}>ดูการแข่งขันทั้งหมด</Link>
      </section>
    )
  }

  const views = getTournamentMatches(state, tournament.id)
  const visible = views.filter((view) => !status || view.status === status)

  function filterByStatus(value: string) {
    const next = new URLSearchParams(params)
    next.delete('match')
    if (value) next.set('status', value)
    else next.delete('status')
    setParams(next, { replace: true, preventScrollReset: true })
  }

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <Link to={`/tournaments/${tournament.id}`} className="inline-flex min-h-11 items-center text-sm font-semibold text-primary hover:underline">
            {tournament.title}
          </Link>
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">คู่แข่งขันและผล</h1>
        </div>
        {views.length > 0 && (
          <Link to={matchViewLink(tournament.id, 'bracket', activeMatch ?? undefined)}
            className={buttonVariants('secondary')}>
            ดูสายแข่ง
          </Link>
        )}
      </header>
      {views.length > 0 && (
        <label className="flex max-w-xs flex-col gap-1 text-sm font-medium">
          สถานะแมตช์
          <select value={status} onChange={(event) => filterByStatus(event.currentTarget.value)}
            className="min-h-11 rounded-lg border border-input bg-card px-3">
            <option value="">ทุกสถานะ</option>
            {statusOptions.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
          </select>
        </label>
      )}
      {visible.length > 0 ? (
        <section aria-labelledby="event-matches" className="space-y-3">
          <h2 id="event-matches" className="sr-only">รายการคู่แข่งขัน</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {visible.map((view) => (
              <MatchCard key={view.match.id} view={view} highlighted={activeMatch === view.match.id}
                ref={activeMatch === view.match.id ? selectedCard : undefined} />
            ))}
          </div>
        </section>
      ) : (
        <p role="status" className="rounded-xl border bg-card p-5 text-secondary-text">
          {views.length ? 'ไม่มีคู่แข่งขันในสถานะที่เลือก' : 'ยังไม่มีคู่แข่งขันสำหรับงานนี้'}
        </p>
      )}
    </div>
  )
}
