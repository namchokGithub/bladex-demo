import { UserRound } from 'lucide-react'
import { Link, useParams, useSearchParams } from 'react-router'
import { RegistrationDetails } from '@/components/RegistrationDetails'
import { buttonVariants } from '@/components/ui/button'
import { DEMO_PLAYER_ID, players, sessions, tournaments } from '@/demo/fixtures'
import { getOwnRegistrations } from '@/demo/service'
import { useDemo } from '@/demo/use-demo'
import { gameLabels } from '@/lib/tournament-display'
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

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <header className="flex items-center gap-4 rounded-xl border bg-card p-5 sm:p-7">
        <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-primary-soft text-primary">
          <UserRound size={24} aria-hidden="true" />
        </span>
        <div>
          <h1 className="text-2xl font-bold">{player.name}</h1>
          <p className="text-sm text-secondary-text">{player.id} · {gameLabels[player.gameId]}</p>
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
    </div>
  )
}
