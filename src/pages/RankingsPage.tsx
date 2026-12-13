import { Search, UserRound } from 'lucide-react'
import { Link, useSearchParams } from 'react-router'
import { RankingPodium } from '@/components/RankingPodium'
import { Button } from '@/components/ui/button'
import { DEMO_NOW, DEMO_PLAYER_ID, players } from '@/demo/fixtures'
import { getRankedPlayers, getRankingScope, rankingSearch, rankingSeasons } from '@/demo/rankings'
import type { RankingScope } from '@/demo/rankings'
import { formatDate, gameLabels } from '@/lib/tournament-display'

const games = ['beyblade-x', 'card-games'] as const

export function RankingsPage() {
  const [params, setParams] = useSearchParams()
  const scope = getRankingScope(params)
  const rankings = getRankedPlayers(scope)
  const query = params.get('q') ?? ''
  const needle = query.trim().toLowerCase()
  const filtered = rankings.filter((player) => player.name.toLowerCase().includes(needle))
  const ownPlayer = players.find(({ id }) => id === DEMO_PLAYER_ID)

  function updateFilters(nextScope: RankingScope, nextQuery = '') {
    const search = rankingSearch(nextScope)
    if (nextQuery) search.set('q', nextQuery)
    setParams(search, { replace: true })
  }

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">อันดับผู้เล่น</h1>
        <p className="mt-1 text-sm text-secondary-text">
          นับเฉพาะงานที่จบแล้ว · อัปเดต {formatDate(DEMO_NOW)}
        </p>
      </header>

      <section aria-label="ตัวกรองอันดับ" className="flex flex-wrap items-end justify-between gap-4 rounded-xl border bg-card p-4">
        <div role="group" aria-label="ประเภทเกม" className="flex flex-wrap gap-2">
          {games.map((gameId) => (
            <Button key={gameId} variant={scope.gameId === gameId ? 'primary' : 'secondary'}
              aria-pressed={scope.gameId === gameId} onClick={() => updateFilters({ ...scope, gameId })}>
              {gameLabels[gameId]}
            </Button>
          ))}
        </div>
        <label className="flex items-center gap-2 text-sm font-medium">
          ฤดูกาล
          <select value={scope.season} onChange={(event) => updateFilters({ ...scope, season: Number(event.currentTarget.value) })}
            className="min-h-11 rounded-lg border border-input bg-card px-3 py-2 text-sm">
            {rankingSeasons.map((season) => <option key={season} value={season}>{season}</option>)}
          </select>
        </label>
      </section>

      {rankings.length > 0 && (
        <section aria-labelledby="ranking-podium" className="space-y-3">
          <h2 id="ranking-podium" className="text-xl font-bold">3 อันดับแรก</h2>
          <RankingPodium rankings={rankings} scope={scope} />
        </section>
      )}

      <section aria-labelledby="ranking-table" className="overflow-hidden rounded-xl border bg-card shadow-sm">
        <div className="flex flex-wrap items-end justify-between gap-3 p-4">
          <div className="w-full sm:w-auto">
            <h2 id="ranking-table" className="font-bold">ตารางอันดับ</h2>
            <p className="mt-1 text-sm text-secondary-text">{gameLabels[scope.gameId]} · {scope.season}</p>
          </div>
          <div className="flex w-full flex-wrap items-end gap-2 sm:w-auto">
            <label className="min-w-0 flex-1 text-sm font-medium">
              ค้นหาผู้เล่น
              <span className="relative mt-1 block">
                <Search size={16} aria-hidden="true" className="pointer-events-none absolute inset-s-3 top-1/2 -translate-y-1/2 text-secondary-text" />
                <input type="search" value={query} onChange={(event) => updateFilters(scope, event.currentTarget.value)}
                  className="min-h-11 w-full rounded-lg border border-input bg-card py-2 ps-9 pe-3 text-sm" />
              </span>
            </label>
            {ownPlayer && (
              <Button variant="secondary" onClick={() => updateFilters({ ...scope, gameId: ownPlayer.gameId }, ownPlayer.name)}>
                <UserRound size={16} aria-hidden="true" /> อันดับของฉัน
              </Button>
            )}
          </div>
        </div>
        {filtered.length > 0 ? (
          <table aria-labelledby="ranking-table" className="w-full border-collapse text-sm">
            <thead className="border-y bg-secondary text-xs font-semibold text-secondary-text">
              <tr>
                <th scope="col" className="w-16 py-2 text-center">อันดับ</th>
                <th scope="col" className="px-2 py-2 text-start sm:px-4">ผู้เล่น</th>
                <th scope="col" className="px-3 py-2 text-end sm:px-4">คะแนน</th>
                <th scope="col" className="hidden px-4 py-2 text-end sm:table-cell">งานที่จบแล้ว</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {filtered.map((player) => (
                <tr key={player.playerId} className={player.playerId === DEMO_PLAYER_ID ? 'bg-primary-soft/50' : undefined}>
                  <td className="py-3 text-center font-semibold tabular-nums">{player.rank}</td>
                  <th scope="row" className="px-2 py-1 text-start sm:px-4">
                    <Link to={{ pathname: `/players/${player.playerId}`, search: rankingSearch(scope).toString() }}
                      className="inline-flex min-h-11 flex-col justify-center rounded-md py-1 font-semibold text-primary hover:underline">
                      <span>{player.name}</span>
                      <span className="text-xs font-medium text-secondary-text">
                        {player.tier}<span className="sm:hidden"> · {player.completedEvents} งาน</span>
                      </span>
                    </Link>
                  </th>
                  <td className="px-3 py-3 text-end font-semibold tabular-nums sm:px-4">{player.points.toLocaleString('th-TH')}</td>
                  <td className="hidden px-4 py-3 text-end tabular-nums text-secondary-text sm:table-cell">{player.completedEvents}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div role="status" className="border-t p-6 text-center text-secondary-text">
            {needle ? 'ไม่พบผู้เล่นที่ตรงกับชื่อที่ค้นหา' : 'ยังไม่มีอันดับในฤดูกาลนี้'}
          </div>
        )}
      </section>
    </div>
  )
}
