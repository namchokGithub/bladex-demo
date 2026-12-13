import type { ReactNode } from 'react'
import type { Session, Tournament } from '@/demo/types'
import { formatDate, formatFee } from '@/lib/tournament-display'
import { SessionTiming } from './SessionTiming'

export function RegistrationDetails({ tournament, session }: { tournament: Tournament; session: Session }) {
  return (
    <div className="space-y-3">
      <dl className="grid gap-2 text-sm text-secondary-text sm:grid-cols-3">
        <div>
          <dt>รอบแข่งขัน</dt>
          <dd className="font-semibold text-foreground">{session.label}</dd>
        </div>
        <div>
          <dt>วันและสถานที่</dt>
          <dd className="font-semibold text-foreground">{formatDate(session.startsAt)} · {tournament.venue}</dd>
        </div>
        <div>
          <dt>ค่าสมัคร</dt>
          <dd className="font-semibold text-foreground">{formatFee(tournament.feeThb)}</dd>
        </div>
      </dl>
      <SessionTiming session={session} />
    </div>
  )
}

export function RegistrationActions({ children }: { children: ReactNode }) {
  return (
    <div className="sticky bottom-[var(--mobile-nav-height)] z-10 -mx-4 flex flex-wrap justify-end gap-2 border-y bg-card px-4 py-3 shadow-sm sm:mx-0 sm:rounded-xl sm:border">
      {children}
    </div>
  )
}
