import { MapPin } from 'lucide-react'
import type { Ref } from 'react'
import type { MatchView } from '@/demo/service'
import { formatDate, formatTime, matchSideLabel, roundLabels } from '@/lib/tournament-display'
import { cn } from '@/lib/utils'

const statusLabels: Record<MatchView['status'], string> = {
  scheduled: 'รอแข่ง',
  'in-progress': 'กำลังแข่ง',
  completed: 'จบแล้ว',
}

export function MatchCard({ view, eventTitle, highlighted, compact, headingLevel = 3, ref }: {
  view: MatchView
  eventTitle?: string
  highlighted?: boolean
  compact?: boolean
  headingLevel?: 3 | 4
  ref?: Ref<HTMLElement>
}) {
  const { match, sides, status, result } = view
  const Heading = headingLevel === 4 ? 'h4' : 'h3'

  return (
    <article ref={ref} tabIndex={highlighted ? -1 : undefined}
      className={cn('w-full min-w-0 space-y-2 rounded-xl border bg-card p-4',
        highlighted && 'border-primary bg-primary-soft', compact && 'px-3 py-2.5')}>
      <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 text-xs text-secondary-text">
        <span>{eventTitle && `${eventTitle} · `}{compact ? match.label : `${roundLabels[match.round]} · ${match.label}`}</span>
        <span className={cn('rounded-full px-2 py-0.5 font-semibold',
          status === 'in-progress' ? 'bg-primary-soft text-primary-active' : 'bg-secondary text-secondary-text')}>
          {statusLabels[status]}
        </span>
      </div>
      <Heading className="wrap-anywhere font-bold">{sides.map(matchSideLabel).join(' พบ ')}</Heading>
      <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-secondary-text">
        <span className="inline-flex items-center gap-1"><MapPin size={15} aria-hidden="true" /> สนาม {match.station}</span>
        <span>{formatTime(match.startsAt)}</span>
        {result && <span className="font-semibold text-foreground">ผล {result.scores.join('–')}</span>}
      </p>
      {result && !compact && (
        <p className="text-xs text-secondary-text">อัปเดต {formatDate(result.recordedAt)} · {formatTime(result.recordedAt)}</p>
      )}
    </article>
  )
}
