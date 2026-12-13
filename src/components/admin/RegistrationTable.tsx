import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useSearchParams } from 'react-router'
import { Button } from '@/components/ui/button'
import type { AdminRegistrationRow } from '@/demo/service'
import type { Session } from '@/demo/types'

const pageSize = 10

export function RegistrationTable({ registrations, sessions }: {
  registrations: readonly AdminRegistrationRow[]
  sessions: readonly Session[]
}) {
  const [params, setParams] = useSearchParams()
  const query = params.get('q') ?? ''
  const sessionId = sessions.find(({ id }) => id === params.get('session'))?.id ?? ''
  const searchTerm = query.trim().toLowerCase()
  const filtered = registrations.filter((registration) =>
    (!sessionId || registration.sessionId === sessionId) &&
    (!searchTerm || registration.playerName.toLowerCase().includes(searchTerm) ||
      registration.id.toLowerCase().includes(searchTerm)))
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize))
  const requestedPage = Number(params.get('page'))
  const page = Number.isSafeInteger(requestedPage) ? Math.min(pageCount, Math.max(1, requestedPage)) : 1
  const start = (page - 1) * pageSize
  const visibleRows = filtered.slice(start, start + pageSize)

  function changeFilter(filter: 'q' | 'session', value: string) {
    const next = new URLSearchParams(params)
    if (value) next.set(filter, value)
    else next.delete(filter)
    next.delete('page')
    setParams(next, { replace: true })
  }

  function changePage(nextPage: number) {
    const next = new URLSearchParams(params)
    if (nextPage > 1) next.set('page', String(nextPage))
    else next.delete('page')
    setParams(next, { replace: true })
  }

  return (
    <section aria-labelledby="admin-registration-list" className="overflow-hidden rounded-xl border bg-card shadow-sm">
      <div className="space-y-3 p-4 sm:p-5">
        <h2 id="admin-registration-list" className="text-xl font-bold">รายชื่อผู้สมัคร</h2>
        <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto]">
          <label className="flex flex-col gap-1 text-sm font-medium">
            ค้นหาผู้สมัคร
            <input type="search" value={query} placeholder="ชื่อผู้เล่น หรือเลขยืนยัน"
              onChange={(event) => changeFilter('q', event.currentTarget.value)}
              className="min-h-11 min-w-0 rounded-lg border border-input bg-card px-3 text-sm" />
          </label>
          <label className="flex flex-col gap-1 text-sm font-medium">
            รอบแข่งขัน
            <select value={sessionId} onChange={(event) => changeFilter('session', event.currentTarget.value)}
              className="min-h-11 rounded-lg border border-input bg-card px-3 text-sm">
              <option value="">ทุกรอบ</option>
              {sessions.map((session) => <option key={session.id} value={session.id}>{session.label}</option>)}
            </select>
          </label>
        </div>
        <p aria-live="polite" className="text-sm text-secondary-text">
          {filtered.length > 0
            ? `แสดง ${start + 1}–${start + visibleRows.length} จาก ${filtered.length} คน`
            : 'ไม่พบผู้สมัครที่ตรงกับตัวกรอง'}
        </p>
      </div>
      {visibleRows.length > 0 && (
        <table aria-labelledby="admin-registration-list" className="w-full border-collapse text-start text-sm">
          <thead className="border-y bg-secondary text-xs font-semibold text-secondary-text">
            <tr>
              <th scope="col" className="px-3 py-2 text-start sm:px-5">เลขยืนยัน</th>
              <th scope="col" className="px-3 py-2 text-start sm:px-5">ผู้เล่น</th>
              <th scope="col" className="px-3 py-2 text-start sm:px-5">รอบแข่งขัน</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {visibleRows.map((registration) => (
              <tr key={registration.id}>
                <th scope="row" className="px-3 py-3 text-start font-semibold tabular-nums sm:px-5">{registration.id}</th>
                <td className="px-3 py-3 wrap-anywhere sm:px-5">{registration.playerName}</td>
                <td className="px-3 py-3 text-secondary-text sm:px-5">{registration.sessionLabel}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {pageCount > 1 && (
        <nav aria-label="หน้ารายชื่อผู้สมัคร" className="flex flex-wrap items-center justify-between gap-2 border-t p-3 sm:p-4">
          <Button variant="secondary" onClick={() => changePage(page - 1)} disabled={page === 1}>
            <ChevronLeft size={16} aria-hidden="true" /> ก่อนหน้า
          </Button>
          <span aria-live="polite" className="text-sm text-secondary-text">หน้า {page} / {pageCount}</span>
          <Button variant="secondary" onClick={() => changePage(page + 1)} disabled={page === pageCount}>
            ถัดไป <ChevronRight size={16} aria-hidden="true" />
          </Button>
        </nav>
      )}
    </section>
  )
}
