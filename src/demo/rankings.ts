import { DEMO_SEASON, players, rankingEntries } from './fixtures'
import type { GameId, RankingEntry } from './types'

export interface RankingScope {
  gameId: GameId
  season: number
}

export type RankedPlayer = RankingEntry & { name: string; rank: number }

export const rankingSeasons = [...new Set(rankingEntries.map(({ season }) => season))]
  .sort((first, second) => second - first)

export function getRankingScope(params: URLSearchParams, defaultGame: GameId = 'beyblade-x'): RankingScope {
  const game = params.get('game')
  const gameId = game === 'beyblade-x' || game === 'card-games' ? game : defaultGame
  const season = rankingSeasons.find((value) => String(value) === params.get('season')) ?? DEMO_SEASON
  return { gameId, season }
}

export function rankingSearch({ gameId, season }: RankingScope) {
  return new URLSearchParams({ game: gameId, season: String(season) })
}

export function getRankedPlayers({ gameId, season }: RankingScope): RankedPlayer[] {
  return rankingEntries
    .filter((entry) => entry.gameId === gameId && entry.season === season)
    .flatMap((entry) => {
      const player = players.find(({ id }) => id === entry.playerId)
      return player ? [{ ...entry, name: player.name }] : []
    })
    .sort((first, second) => second.points - first.points || first.name.localeCompare(second.name))
    .map((entry, index) => ({ ...entry, rank: index + 1 }))
}
