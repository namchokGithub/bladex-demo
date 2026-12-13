import { ArrowUpRight, CalendarDays, Layers, MapPin, Users } from 'lucide-react'
import { Link } from 'react-router'
import arenaCover from '@/assets/arena-cover.webp'
import type { TournamentView } from '@/demo/service'
import type { GameId } from '@/demo/types'
import { cn } from '@/lib/utils'
import { formatDate, formatFee, gameLabels, statusLabels, tournamentScheduleLink } from '@/lib/tournament-display'
import { buttonVariants } from './ui/button'

const statusStyles: Record<TournamentView['listingStatus'], string> = {
  'registration-open': 'bg-primary-soft text-primary-hover',
  full: 'bg-accent-soft text-accent-hover',
  'registration-closed': 'bg-secondary text-secondary-text',
  'in-progress': 'bg-primary-soft text-primary-active',
  completed: 'bg-secondary text-secondary-text',
}

export function TournamentStatusBadge({ status }: { status: TournamentView['listingStatus'] }) {
  return (
    <span className={cn('inline-flex rounded-full px-2.5 py-1 text-xs font-semibold', statusStyles[status])}>
      {statusLabels[status]}
    </span>
  )
}

export function TournamentCover({ gameId, className, eager = false }: {
  gameId: GameId
  className?: string
  eager?: boolean
}) {
  const coverClass = cn('relative overflow-hidden bg-primary-soft', className)
  if (gameId === 'card-games') {
    return (
      <div aria-hidden="true" className={cn(coverClass, 'grid place-items-center bg-accent-soft')}>
        <div className="grid size-18 rotate-[-8deg] place-items-center rounded-xl border border-accent/20 bg-card text-accent shadow-sm">
          <Layers size={32} />
        </div>
      </div>
    )
  }

  return (
    <div className={coverClass}>
      <img
        alt=""
        className="h-full w-full object-cover"
        decoding="async"
        fetchPriority={eager ? 'high' : undefined}
        loading={eager ? undefined : 'lazy'}
        src={arenaCover}
      />
    </div>
  )
}

export function TournamentCard({ event }: { event: TournamentView }) {
  const detailsPath = `/tournaments/${event.id}`
  const action = event.listingStatus === 'registration-open'
    ? { to: `${detailsPath}?tab=schedule`, label: 'เลือกรอบ' }
    : event.listingStatus === 'in-progress'
      ? { to: tournamentScheduleLink(event), label: 'ดูตารางแข่ง' }
      : event.listingStatus === 'completed'
        ? { to: tournamentScheduleLink(event), label: 'ดูผล' }
        : { to: detailsPath, label: 'ดูรายละเอียด' }

  return (
    <article className="flex min-w-0 flex-col overflow-hidden rounded-xl border bg-card shadow-sm">
      <TournamentCover gameId={event.gameId} className="aspect-[16/7]" />
      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold text-secondary-text">{gameLabels[event.gameId]}</span>
          <TournamentStatusBadge status={event.listingStatus} />
        </div>
        <h3 className="mt-3 text-lg font-bold">
          <Link to={detailsPath} className="rounded hover:text-primary">{event.title}</Link>
        </h3>
        <ul className="mt-3 space-y-1.5 text-sm text-secondary-text">
          <li className="flex items-center gap-2"><CalendarDays size={16} aria-hidden="true" />{formatDate(event.startsAt)}</li>
          <li className="flex items-center gap-2"><MapPin size={16} aria-hidden="true" />{event.venue}</li>
          <li className="flex items-center gap-2">
            <Users size={16} aria-hidden="true" /> ผู้สมัคร {event.availability.registered}/{event.availability.capacity} คน
          </li>
        </ul>
        <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-5">
          <span className="font-semibold">{formatFee(event.feeThb)}</span>
          <Link aria-label={`${action.label} ${event.title}`} to={action.to} className={buttonVariants('secondary')}>
            {action.label}<ArrowUpRight size={15} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  )
}
