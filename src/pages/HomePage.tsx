import { ArrowRight, CalendarDays, CalendarClock, MapPin } from 'lucide-react'
import { Link } from 'react-router'
import { RankingPodium } from '@/components/RankingPodium'
import { TournamentCard, TournamentCover, TournamentStatusBadge } from '@/components/TournamentCard'
import { buttonVariants } from '@/components/ui/button'
import { DEMO_NOW, DEMO_PLAYER_ID, DEMO_SEASON, tournaments } from '@/demo/fixtures'
import { getRankedPlayers, rankingSearch } from '@/demo/rankings'
import { getNextMatch, getTournamentView } from '@/demo/service'
import { useDemo } from '@/demo/use-demo'
import { dateKey, formatDate, formatTime, gameLabels, tournamentScheduleLink } from '@/lib/tournament-display'

export function HomePage() {
  const state = useDemo()
  const featured = getTournamentView(state, tournaments[0])
  const upcoming = tournaments
    .filter((event) => Date.parse(event.startsAt) >= Date.parse(DEMO_NOW))
    .sort((first, second) => Date.parse(first.startsAt) - Date.parse(second.startsAt))
    .slice(0, 3)
  const nextMatch = getNextMatch(state, DEMO_PLAYER_ID)
  const nextEvent = tournaments.find((event) => event.id === nextMatch?.match.tournamentId)
  const hasMatchToday = nextMatch && nextEvent && dateKey(nextMatch.match.startsAt) === dateKey(DEMO_NOW)
  const rankingScope = { gameId: featured.gameId, season: DEMO_SEASON }
  const rankings = getRankedPlayers(rankingScope)

  return (
    <div className="space-y-6 sm:space-y-8">
      <h1 className="sr-only">หน้าแรก BladeX</h1>
      {hasMatchToday && (
        <section aria-labelledby="next-match" className="flex flex-wrap items-center gap-3 rounded-xl border border-primary/20 bg-primary-soft p-4 sm:gap-4">
          <div className="grid size-10 shrink-0 place-items-center rounded-lg bg-card text-primary">
            <CalendarClock size={21} aria-hidden="true" />
          </div>
          <div className="min-w-0 flex-1">
            <h2 id="next-match" className="font-bold text-primary-active">คู่ถัดไปของฉัน</h2>
            <p className="text-sm text-secondary-text">
              {nextMatch.sides.map((side) => side.kind === 'player' ? side.player.name : `รอผู้ชนะ ${side.sourceLabel}`).join(' พบ ')}
              {' · '}<span className="whitespace-nowrap">{formatTime(nextMatch.match.startsAt)}</span>{' · '}สนาม {nextMatch.match.station}
            </p>
          </div>
          <Link to={tournamentScheduleLink(nextEvent, nextMatch.match.startsAt, nextMatch.match.id)}
            className={buttonVariants('secondary', 'shrink-0')}>
            ดูคู่แข่งขัน
          </Link>
        </section>
      )}

      <section aria-labelledby="featured-event" className="grid overflow-hidden rounded-xl border bg-card shadow-sm md:grid-cols-[1fr_1.15fr]">
        <div className="flex flex-col justify-center p-5 sm:p-8 lg:p-10">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-semibold text-primary">{gameLabels[featured.gameId]}</span>
            <TournamentStatusBadge status={featured.listingStatus} />
          </div>
          <h2 id="featured-event" className="mt-3 text-4xl font-bold leading-tight tracking-tight lg:text-5xl">
            {featured.title}
          </h2>
          <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-sm text-secondary-text">
            <span className="inline-flex items-center gap-2"><CalendarDays size={16} aria-hidden="true" />{formatDate(featured.startsAt)}</span>
            <span className="inline-flex items-center gap-2"><MapPin size={16} aria-hidden="true" />{featured.venue}</span>
          </div>
          {featured.announcement && <p className="mt-3 text-sm text-secondary-text">{featured.announcement}</p>}
          <div className="mt-5 flex flex-wrap gap-2">
            <Link to={`/tournaments/${featured.id}`} className={buttonVariants()}>
              ดูรายละเอียด <ArrowRight size={16} aria-hidden="true" />
            </Link>
            <Link to="/schedule" className={buttonVariants('secondary')}>ตารางแข่ง</Link>
          </div>
        </div>
        <TournamentCover gameId={featured.gameId} className="aspect-video md:aspect-auto md:min-h-72" eager />
      </section>

      <section aria-labelledby="upcoming-events" className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 id="upcoming-events" className="text-xl font-bold sm:text-2xl">งานใกล้ถึง</h2>
          <Link to="/tournaments" className="inline-flex min-h-11 items-center gap-2 rounded-lg px-2 text-sm font-semibold text-primary hover:bg-primary-soft">
            ดูการแข่งขันทั้งหมด <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {upcoming.map((event) => <TournamentCard key={event.id} event={getTournamentView(state, event)} />)}
        </div>
      </section>

      {rankings.length > 0 && (
        <section aria-labelledby="home-podium" className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 id="home-podium" className="text-xl font-bold sm:text-2xl">3 อันดับแรก</h2>
              <p className="text-sm text-secondary-text">{gameLabels[rankingScope.gameId]} · ฤดูกาล {rankingScope.season}</p>
            </div>
            <Link to={{ pathname: '/rankings', search: rankingSearch(rankingScope).toString() }}
              className="inline-flex min-h-11 items-center gap-2 rounded-lg px-2 text-sm font-semibold text-primary hover:bg-primary-soft">
              ดูอันดับทั้งหมด <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
          <RankingPodium rankings={rankings} scope={rankingScope} />
        </section>
      )}
    </div>
  )
}
