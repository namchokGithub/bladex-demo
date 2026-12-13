import type { Session } from '@/demo/types'
import { formatTime } from '@/lib/tournament-display'

export function SessionTiming({ session }: { session: Session }) {
  return (
    <dl className="grid gap-2 text-sm text-secondary-text sm:grid-cols-3">
      <div>
        <dt>รายงานตัว</dt>
        <dd className="font-semibold text-foreground">{formatTime(session.checkInAt)}</dd>
      </div>
      <div>
        <dt>เริ่มแข่ง</dt>
        <dd className="font-semibold text-foreground">{formatTime(session.startsAt)}</dd>
      </div>
      <div>
        <dt>จุดรายงานตัว</dt>
        <dd className="font-semibold text-foreground">{session.checkInLocation}</dd>
      </div>
    </dl>
  )
}
