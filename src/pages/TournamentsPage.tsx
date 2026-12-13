import { CalendarDays, ListFilter } from 'lucide-react'
import { useSearchParams } from 'react-router'
import { TournamentCard } from '@/components/TournamentCard'
import { Button } from '@/components/ui/button'
import { tournaments } from '@/demo/fixtures'
import { getTournamentView } from '@/demo/service'
import { useDemo } from '@/demo/use-demo'
import { dateKey, gameLabels, isCalendarDate, statusLabels } from '@/lib/tournament-display'

const gameOptions = ['beyblade-x', 'card-games'] as const
const statusOptions = ['registration-open', 'full', 'in-progress', 'completed', 'registration-closed'] as const

export function TournamentsPage() {
  const state = useDemo()
  const [params, setParams] = useSearchParams()
  const game = gameOptions.find((option) => option === params.get('game'))
  const status = statusOptions.find((option) => option === params.get('status'))
  const dateParam = params.get('date')
  const date = isCalendarDate(dateParam) ? dateParam : ''

  function setFilter(key: string, value: string) {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next, { replace: true })
  }

  const clearFilters = () => setParams({}, { replace: true })
  const events = tournaments
    .map((event) => getTournamentView(state, event))
    .filter((event) => (!game || event.gameId === game) &&
      (!status || event.listingStatus === status) &&
      (!date || dateKey(event.startsAt) === date))
    .sort((first, second) => Number(second.listingStatus === 'registration-open') -
      Number(first.listingStatus === 'registration-open') ||
      Date.parse(first.startsAt) - Date.parse(second.startsAt))

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">การแข่งขัน</h1>
        <p className="mt-1 text-secondary-text">ค้นหางาน Beyblade X และ Card Games</p>
      </header>

      <section aria-label="ตัวกรองการแข่งขัน" className="space-y-4 rounded-xl border bg-card p-4 sm:p-5">
        <div role="group" aria-label="ประเภทเกม" className="flex flex-wrap gap-2">
          <Button variant={game ? 'secondary' : 'primary'} aria-pressed={!game} onClick={() => setFilter('game', '')}>
            ทั้งหมด
          </Button>
          {gameOptions.map((option) => (
            <Button key={option} variant={game === option ? 'primary' : 'secondary'}
              aria-pressed={game === option} onClick={() => setFilter('game', option)}>
              {gameLabels[option]}
            </Button>
          ))}
        </div>
        <div className="flex flex-wrap items-end gap-3 border-t pt-3">
          <label className="flex min-w-0 flex-col gap-1 text-sm font-medium">
            <span className="flex items-center gap-1.5"><CalendarDays size={15} aria-hidden="true" />วันที่แข่งขัน</span>
            <input
              type="date" value={date} onChange={(event) => setFilter('date', event.currentTarget.value)}
              className="min-h-11 rounded-lg border border-input bg-card px-3 py-2 text-sm"
            />
          </label>
          <label className="flex min-w-0 flex-col gap-1 text-sm font-medium">
            <span className="flex items-center gap-1.5"><ListFilter size={15} aria-hidden="true" />สถานะ</span>
            <select value={status ?? ''} onChange={(event) => setFilter('status', event.currentTarget.value)}
              className="min-h-11 rounded-lg border border-input bg-card px-3 py-2 text-sm">
              <option value="">ทุกสถานะ</option>
              {statusOptions.map((option) => <option key={option} value={option}>{statusLabels[option]}</option>)}
            </select>
          </label>
          {(game || date || status) && (
            <Button className="border-transparent bg-transparent text-primary" variant="secondary" onClick={clearFilters}>
              ล้างตัวกรอง
            </Button>
          )}
        </div>
      </section>

      <section aria-labelledby="tournament-results" className="space-y-3">
        <h2 id="tournament-results" aria-live="polite" className="font-semibold">พบ {events.length} รายการ</h2>
        {events.length > 0 ? (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {events.map((event) => <TournamentCard key={event.id} event={event} />)}
          </div>
        ) : (
          <div className="rounded-xl border bg-card p-8 text-center">
            <h3 className="font-bold">ไม่พบการแข่งขัน</h3>
            <p className="mt-1 text-sm text-secondary-text">ลองเลือกวันอื่นหรือล้างตัวกรองเพื่อดูงานทั้งหมด</p>
            <Button className="mt-4" onClick={clearFilters}>ดูงานทั้งหมด</Button>
          </div>
        )}
      </section>
    </div>
  )
}
