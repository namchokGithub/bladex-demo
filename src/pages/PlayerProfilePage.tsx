import { UserRound } from 'lucide-react'
import { Link, useParams, useSearchParams } from 'react-router'
import { RegistrationDetails } from '@/components/RegistrationDetails'
import { buttonVariants } from '@/components/ui/button'
import { DEMO_PLAYER_ID, players, sessions, tournaments } from '@/demo/fixtures'
import { getRankedPlayers, getRankingScope, rankingSearch } from '@/demo/rankings'
import { getOwnRegistrations } from '@/demo/service'
import { useDemo } from '@/demo/use-demo'
import { formatDate, gameLabels, tournamentScheduleLink } from '@/lib/tournament-display'
import { cn } from '@/lib/utils'

export function PlayerProfilePage() {
  const state = useDemo()
  const { playerId } = useParams()
  const [params] = useSearchParams()
  const player = players.find((item) => item.id === playerId)

  if (!player) {
    return (
      <section className="rounded-xl border bg-card p-6">
        <h1 className="text-2xl font-bold">ไม่พบผู้เล่น</h1>
        <Link to="/" className={buttonVariants('secondary', 'mt-4')}>กลับหน้าแรก</Link>
      </section>
    )
  }

  const isOwnProfile = player.id === DEMO_PLAYER_ID && state.role === 'customer'
  const registrations = getOwnRegistrations(state, player.id)
  const selectedRegistration = params.get('registration')
  const scope = getRankingScope(params, player.gameId)
  const ranking = getRankedPlayers(scope).find((entry) => entry.playerId === player.id)
  const stats = player.stats
  const completedEvents = stats?.completedEvents ?? ranking?.completedEvents
  const matchesPlayed = stats ? stats.wins + stats.losses : 0
  const winRate = stats && matchesPlayed > 0 ? `${Math.round(stats.wins / matchesPlayed * 100)}%` : '—'
  const history = (player.history ?? [])
    .flatMap((entry) => {
      const tournament = tournaments.find((event) => event.id === entry.tournamentId && event.status === 'completed')
      return tournament ? [{ ...entry, tournament }] : []
    })
    .sort((first, second) => Date.parse(second.tournament.startsAt) - Date.parse(first.tournament.startsAt))

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <header className="space-y-4 rounded-xl border bg-card p-5 sm:p-7">
        <div className="flex flex-wrap items-center gap-4">
          <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-primary-soft text-primary">
            <UserRound size={24} aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1">
            <h1 className="text-2xl font-bold">{player.name}</h1>
            <p className="text-sm text-secondary-text">{player.id} · {gameLabels[player.gameId]}</p>
          </div>
          {ranking && (
            <p className="rounded-lg bg-primary-soft px-3 py-2 text-sm font-semibold text-primary-active">
              อันดับ {ranking.rank} · {ranking.tier}
            </p>
          )}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-3">
          <div>
            <p className="text-sm text-secondary-text">{gameLabels[scope.gameId]} · ฤดูกาล {scope.season}</p>
            {ranking
              ? <p className="mt-1 font-bold tabular-nums">{ranking.points.toLocaleString('th-TH')} คะแนน</p>
              : <p className="mt-1 text-sm text-secondary-text">ยังไม่มีอันดับในฤดูกาลนี้</p>}
          </div>
          <Link to={{ pathname: '/rankings', search: rankingSearch(scope).toString() }}
            className={buttonVariants('secondary')}>
            ดูตารางอันดับ
          </Link>
        </div>
      </header>
      {isOwnProfile && (
        <section aria-labelledby="player-registrations" className="space-y-3">
          <h2 id="player-registrations" className="text-xl font-bold">ใบยืนยันการสมัคร</h2>
          {registrations.map((registration) => {
            const tournament = tournaments.find((event) => event.id === registration.tournamentId)
            const session = sessions.find((entry) => entry.id === registration.sessionId && entry.tournamentId === tournament?.id)
            if (!tournament || !session) return null

            return (
              <article key={registration.id} className={cn(
                'space-y-3 rounded-xl border bg-card p-5',
                selectedRegistration === registration.id && 'border-primary',
              )}>
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h3 className="font-bold">{tournament.title}</h3>
                    <p className="text-sm text-secondary-text">เลขยืนยัน <strong className="text-foreground">{registration.id}</strong></p>
                  </div>
                  <span className="rounded-full bg-primary-soft px-2.5 py-1 text-xs font-semibold text-primary-hover">ยืนยันแล้ว</span>
                </div>
                <RegistrationDetails tournament={tournament} session={session} />
                <Link to={`/tournaments/${tournament.id}?tab=schedule`} className={buttonVariants('secondary')}>
                  ดูรอบแข่งขัน
                </Link>
              </article>
            )
          })}
          {registrations.length === 0 && <p className="text-secondary-text">ยังไม่มีรายการสมัครแข่งขัน</p>}
        </section>
      )}

      {completedEvents !== undefined && (
        <section aria-labelledby="player-stats" className="space-y-3 rounded-xl border bg-card p-5 sm:p-7">
          <h2 id="player-stats" className="text-xl font-bold">สถิติการแข่งขัน</h2>
          <dl className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            <div className="rounded-lg bg-secondary p-3">
              <dt className="text-sm text-secondary-text">งานที่จบแล้ว</dt>
              <dd className="font-bold tabular-nums">{completedEvents} งาน</dd>
            </div>
            {stats && (
              <>
                <div className="rounded-lg bg-secondary p-3">
                  <dt className="text-sm text-secondary-text">ชนะ</dt>
                  <dd className="font-bold tabular-nums">{stats.wins} แมตช์</dd>
                </div>
                <div className="rounded-lg bg-secondary p-3">
                  <dt className="text-sm text-secondary-text">แพ้</dt>
                  <dd className="font-bold tabular-nums">{stats.losses} แมตช์</dd>
                </div>
                <div className="rounded-lg bg-primary-soft p-3">
                  <dt className="text-sm text-secondary-text">อัตราชนะ</dt>
                  <dd className="font-bold tabular-nums text-primary-active">{winRate}</dd>
                </div>
              </>
            )}
          </dl>
        </section>
      )}

      <section aria-labelledby="player-history" className="space-y-3 rounded-xl border bg-card p-5 sm:p-7">
        <h2 id="player-history" className="text-xl font-bold">ประวัติการแข่งขัน</h2>
        {history.length > 0 ? (
          <ul className="divide-y">
            {history.map(({ tournament, place, points }) => (
              <li key={tournament.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <div>
                  <h3 className="font-semibold">{tournament.title}</h3>
                  <p className="text-sm text-secondary-text">
                    {formatDate(tournament.startsAt)} · อันดับ {place} · {points.toLocaleString('th-TH')} คะแนน
                  </p>
                </div>
                <Link to={tournamentScheduleLink(tournament)} className={buttonVariants('secondary')}>
                  ดูผลการแข่งขัน
                </Link>
              </li>
            ))}
          </ul>
        ) : <p className="text-sm text-secondary-text">ยังไม่มีประวัติการแข่งขันที่จบแล้ว</p>}
      </section>
    </div>
  )
}
