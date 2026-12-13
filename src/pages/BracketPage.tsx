import { Minus, Plus, RotateCcw } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router'
import { MatchCard } from '@/components/MatchCard'
import { Button, buttonVariants } from '@/components/ui/button'
import { DEMO_PLAYER_ID, tournaments } from '@/demo/fixtures'
import { getPlayerMatch, getTournamentMatches } from '@/demo/service'
import { useDemo } from '@/demo/use-demo'
import { matchViewLink, roundLabels } from '@/lib/tournament-display'
import { cn } from '@/lib/utils'

const bracketRounds = ['quarterfinal', 'semifinal', 'final'] as const

function revealMatch(mobile: HTMLElement | null, desktop: HTMLElement | null) {
  const match = [mobile, desktop].find((card) => card && card.getClientRects().length > 0)
  if (!match) return

  match.focus({ preventScroll: true })
  match.scrollIntoView({ block: 'center', inline: 'nearest' })
}

export function BracketPage() {
  const state = useDemo()
  const { tournamentId } = useParams()
  const [params, setParams] = useSearchParams()
  const [zoom, setZoom] = useState(100)
  const mobileCard = useRef<HTMLElement>(null)
  const desktopCard = useRef<HTMLElement>(null)
  const tournament = tournaments.find(({ id }) => id === tournamentId)
  const highlightedId = params.get('match')
  const playerMatch = tournament && getPlayerMatch(state, tournament.id, DEMO_PLAYER_ID)
  const views = tournament ? getTournamentMatches(state, tournament.id) : []
  const rounds = bracketRounds
    .map((round) => ({
      round,
      views: views.filter((view) => view.match.round === round)
        .sort((first, second) => first.match.label.localeCompare(second.match.label, 'en', { numeric: true })),
    }))
    .filter((round) => round.views.length > 0)
  const highlighted = views.find((view) => view.match.id === highlightedId)
  const active = rounds.find(({ round }) => round === highlighted?.match.round) ??
    rounds.find(({ round }) => round === params.get('round')) ??
    rounds.find(({ round }) => round === playerMatch?.match.round) ?? rounds[0]

  useEffect(() => {
    revealMatch(mobileCard.current, desktopCard.current)
  }, [highlightedId])

  if (!tournament) {
    return (
      <section className="space-y-3 rounded-xl border bg-card p-5">
        <h1 className="text-2xl font-bold">ไม่พบการแข่งขัน</h1>
        <Link to="/tournaments" className={buttonVariants('secondary')}>ดูการแข่งขันทั้งหมด</Link>
      </section>
    )
  }

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <Link to={`/tournaments/${tournament.id}`} className="inline-flex min-h-11 items-center text-sm font-semibold text-primary hover:underline">
            {tournament.title}
          </Link>
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">สายแข่ง</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          {playerMatch && (
            <Link to={matchViewLink(tournament.id, 'bracket', playerMatch.match.id)}
              onClick={() => {
                if (highlightedId === playerMatch.match.id) revealMatch(mobileCard.current, desktopCard.current)
              }}
              className={buttonVariants()}>
              คู่ของฉัน
            </Link>
          )}
          <Link to={matchViewLink(tournament.id, 'matches', highlightedId ?? undefined)}
            className={buttonVariants('secondary')}>
            ดูคู่แข่งขันและผล
          </Link>
        </div>
      </header>

      {!active ? (
        <p className="rounded-xl border bg-card p-5 text-secondary-text">ยังไม่ประกาศสายแข่งสำหรับงานนี้</p>
      ) : (
        <>
          <section aria-label="สายแข่งตามรอบ" className="space-y-3 lg:hidden">
            <div role="group" aria-label="เลือกรอบแข่งขัน" className="flex flex-wrap gap-2">
              {rounds.map(({ round }) => (
                <Button key={round} variant={round === active.round ? 'primary' : 'secondary'}
                  aria-pressed={round === active.round}
                  onClick={() => setParams({ round }, { replace: true, preventScrollReset: true })}>
                  {roundLabels[round]}
                </Button>
              ))}
            </div>
            <h2 className="font-bold">{roundLabels[active.round]}</h2>
            {active.views.map((view) => (
              <MatchCard key={view.match.id} view={view} highlighted={view.match.id === highlightedId}
                ref={view.match.id === highlightedId ? mobileCard : undefined} />
            ))}
          </section>

          <section aria-label="ภาพรวมสายแข่ง" className="hidden space-y-3 lg:block">
            <div role="group" aria-label="ปรับขนาดสายแข่ง" className="flex flex-wrap items-center gap-2">
              <Button variant="secondary" aria-label="ซูมออก" className="size-11 px-0" disabled={zoom === 75}
                onClick={() => setZoom(zoom - 25)}><Minus size={18} aria-hidden="true" /></Button>
              <span aria-live="polite" className="w-14 text-center text-sm tabular-nums">{zoom}%</span>
              <Button variant="secondary" aria-label="ซูมเข้า" className="size-11 px-0" disabled={zoom === 150}
                onClick={() => setZoom(zoom + 25)}><Plus size={18} aria-hidden="true" /></Button>
              <Button variant="secondary" onClick={() => setZoom(100)}>
                <RotateCcw size={15} aria-hidden="true" /> คืนขนาด
              </Button>
            </div>
            <div tabIndex={0} aria-label="พื้นที่เลื่อนสายแข่ง" className="max-h-[72vh] overflow-auto rounded-xl border bg-secondary p-4">
              <div className="grid min-w-max auto-cols-[17rem] grid-flow-col gap-8" style={{ zoom: zoom / 100 }}>
                {rounds.map(({ round, views: roundViews }, column) => (
                  <section key={round} className="flex flex-col">
                    <h2 className="mb-3 font-bold">{roundLabels[round]}</h2>
                    <div className="flex flex-1 flex-col">
                      {roundViews.map((view, index) => (
                        <div key={view.match.id} className="relative flex flex-1 basis-0 items-center py-2">
                          {column > 0 && (
                            <span aria-hidden="true" className="pointer-events-none absolute end-full top-1/2 w-4 border-t border-input/40" />
                          )}
                          {column < rounds.length - 1 && (
                            <>
                              <span aria-hidden="true" className="pointer-events-none absolute start-full top-1/2 w-4 border-t border-input/40" />
                              <span aria-hidden="true" className={cn(
                                'pointer-events-none absolute start-[calc(100%+1rem)] h-1/2 border-s border-input/40',
                                index % 2 === 0 ? 'top-1/2' : 'bottom-1/2',
                              )} />
                            </>
                          )}
                          <MatchCard view={view} compact highlighted={view.match.id === highlightedId}
                            ref={view.match.id === highlightedId ? desktopCard : undefined} />
                        </div>
                      ))}
                    </div>
                  </section>
                ))}
              </div>
            </div>
          </section>
        </>
      )}
    </div>
  )
}
