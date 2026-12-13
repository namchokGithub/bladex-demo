import { Medal, Trophy } from 'lucide-react'
import { Link } from 'react-router'
import { rankingSearch } from '@/demo/rankings'
import type { RankedPlayer, RankingScope } from '@/demo/rankings'
import { cn } from '@/lib/utils'

export function RankingPodium({ rankings, scope }: { rankings: readonly RankedPlayer[]; scope: RankingScope }) {
  return (
    <ol className="grid grid-cols-3 items-end gap-2 sm:gap-4">
      {rankings.slice(0, 3).map((player) => {
        const firstPlace = player.rank === 1
        const Award = firstPlace ? Trophy : Medal
        return (
          <li key={player.playerId} className="min-w-0">
            <Link to={{ pathname: `/players/${player.playerId}`, search: rankingSearch(scope).toString() }}
              className={cn(
                'flex flex-col items-center justify-center gap-1.5 rounded-xl border px-2 py-4 text-center shadow-sm hover:border-primary sm:px-4',
                firstPlace
                  ? 'min-h-37 border-primary/30 bg-primary-soft text-primary-active sm:min-h-44'
                  : 'min-h-31 bg-card text-foreground sm:min-h-37',
              )}>
              <Award size={firstPlace ? 25 : 20} className={firstPlace ? 'text-primary' : 'text-secondary-text'} aria-hidden="true" />
              <span className="text-xs font-semibold text-secondary-text">อันดับ {player.rank}</span>
              <span className="max-w-full wrap-anywhere font-bold sm:text-xl">{player.name}</span>
              <span className="text-xs font-semibold tabular-nums sm:text-sm">
                {player.points.toLocaleString('th-TH')} คะแนน
              </span>
            </Link>
          </li>
        )
      })}
    </ol>
  )
}
