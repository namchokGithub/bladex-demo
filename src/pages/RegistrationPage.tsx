import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { ArrowLeft, Check } from 'lucide-react'
import { Link, useParams, useSearchParams } from 'react-router'
import { RegistrationActions, RegistrationDetails } from '@/components/RegistrationDetails'
import { SessionTiming } from '@/components/SessionTiming'
import { Button, buttonVariants } from '@/components/ui/button'
import { DEMO_PLAYER_ID, players, sessions, tournaments } from '@/demo/fixtures'
import { getOwnRegistrations, getSessionAvailability, getTournamentView, register, reviewRegistration } from '@/demo/service'
import type { Player, RegisterInput, RegistrationError, Tournament } from '@/demo/types'
import { useDemo } from '@/demo/use-demo'
import { cn } from '@/lib/utils'

const errors: Record<RegistrationError, string> = {
  NOT_CUSTOMER: 'กรุณาสลับเป็นโหมดผู้เล่นก่อนสมัคร',
  TOURNAMENT_NOT_FOUND: 'ไม่พบการแข่งขันนี้',
  REGISTRATION_CLOSED: 'งานนี้ปิดรับสมัครแล้ว',
  ALREADY_REGISTERED: 'คุณมีใบยืนยันสำหรับงานนี้แล้ว',
  SESSION_NOT_FOUND: 'กรุณาเลือกรอบที่จะสมัคร',
  SESSION_FULL: 'รอบที่เลือกเต็มแล้ว กรุณาเลือกรอบอื่น',
  INVALID_EMAIL: 'กรุณากรอกอีเมลให้ถูกต้อง เช่น nova@example.com',
  STORAGE_UNAVAILABLE: 'บันทึกใบสมัครไม่ได้ กรุณาลองยืนยันอีกครั้ง',
}

const isSessionError = (error: RegistrationError | null) => error === 'SESSION_NOT_FOUND' || error === 'SESSION_FULL'

export function RegistrationPage() {
  const { tournamentId } = useParams()
  const [params] = useSearchParams()
  const tournament = tournaments.find((event) => event.id === tournamentId)
  const player = players.find((item) => item.id === DEMO_PLAYER_ID)

  if (!tournament || !player) {
    return (
      <section className="rounded-xl border bg-card p-6">
        <h1 className="text-2xl font-bold">ไม่พบการแข่งขัน</h1>
        <Link to="/tournaments" className={buttonVariants('secondary', 'mt-4')}>ดูการแข่งขันทั้งหมด</Link>
      </section>
    )
  }

  return <RegistrationForm key={tournament.id} tournament={tournament} player={player} requestedSessionId={params.get('session')} />
}

function RegistrationForm({ tournament, player, requestedSessionId }: {
  tournament: Tournament
  player: Player
  requestedSessionId: string | null
}) {
  const state = useDemo()
  const [step, setStep] = useState<'entry' | 'review'>('entry')
  const [error, setError] = useState<RegistrationError | null>(null)
  const [input, setInput] = useState<RegisterInput>(() => {
    const requested = sessions.find((session) => session.id === requestedSessionId && session.tournamentId === tournament.id)
    const available = requested && (getSessionAvailability(state, requested.id)?.remaining ?? 0) > 0
    return { tournamentId: tournament.id, sessionId: available ? requested.id : '', contactEmail: '' }
  })
  const heading = useRef<HTMLHeadingElement>(null)
  const emailField = useRef<HTMLInputElement>(null)
  const sessionField = useRef<HTMLFieldSetElement>(null)
  const confirmation = getOwnRegistrations(state, player.id).find((entry) => entry.tournamentId === tournament.id)
  const confirmedSession = sessions.find((session) => session.id === confirmation?.sessionId)
  const phase = confirmation && confirmedSession ? 'confirmed' : step
  const event = getTournamentView(state, tournament)
  const eventSessions = sessions.filter((session) => session.tournamentId === tournament.id)
  const reviewSession = eventSessions.find((session) => session.id === input.sessionId)
  const detailsPath = `/tournaments/${tournament.id}`
  const canRegister = state.role === 'customer' &&
    (event.listingStatus === 'registration-open' || event.listingStatus === 'full')

  useEffect(() => {
    heading.current?.focus()
  }, [phase])

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (phase === 'review') {
      const result = register(input)
      if (!result.ok) {
        setError(result.error)
        if (isSessionError(result.error)) {
          setInput({ ...input, sessionId: '' })
          setStep('entry')
        }
      }
      return
    }

    const review = reviewRegistration(state, input)
    if (!review.ok) {
      setError(review.error)
      if (review.error === 'INVALID_EMAIL') emailField.current?.focus()
      if (isSessionError(review.error)) sessionField.current?.focus()
      return
    }

    setInput({ ...input, contactEmail: review.value.contactEmail })
    setError(null)
    setStep('review')
  }

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <Link to={`${detailsPath}?tab=schedule`} className="inline-flex min-h-11 items-center gap-2 rounded-lg px-2 text-sm font-medium text-primary hover:bg-primary-soft">
        <ArrowLeft size={16} aria-hidden="true" /> กลับไปดูรอบแข่งขัน
      </Link>

      {phase === 'confirmed' && confirmation && confirmedSession ? (
        <section className="space-y-5 rounded-xl border bg-card p-5 sm:p-7">
          <div className="flex items-center gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-primary-soft text-primary">
              <Check size={22} aria-hidden="true" />
            </span>
            <h1 ref={heading} tabIndex={-1} className="text-2xl font-bold">สมัครสำเร็จ</h1>
          </div>
          <div>
            <p className="font-semibold">{tournament.title} · {player.name}</p>
            <p className="text-sm text-secondary-text">เลขยืนยัน <strong className="text-foreground">{confirmation.id}</strong></p>
          </div>
          <RegistrationDetails tournament={tournament} session={confirmedSession} />
          <Link to={`/players/${player.id}?registration=${encodeURIComponent(confirmation.id)}`} className={buttonVariants()}>
            ดูในโปรไฟล์
          </Link>
        </section>
      ) : (
        <form noValidate onSubmit={submit} className="space-y-4">
          <section className="space-y-5 rounded-xl border bg-card p-5 sm:p-7">
            <div>
              <h1 ref={heading} tabIndex={-1} className="text-2xl font-bold">
                {phase === 'entry' ? 'สมัครแข่งขัน' : 'ตรวจข้อมูลการสมัคร'}
              </h1>
              <p className="mt-1 text-secondary-text">{tournament.title} · {player.name} ({player.id})</p>
            </div>

            {!canRegister ? (
              <p className="text-sm text-accent-hover">{errors[state.role === 'customer' ? 'REGISTRATION_CLOSED' : 'NOT_CUSTOMER']}</p>
            ) : phase === 'entry' ? (
              <>
                <fieldset ref={sessionField} tabIndex={-1}
                  aria-describedby={isSessionError(error) ? 'session-error' : undefined}
                  className="space-y-2">
                  <legend className="mb-2 font-semibold">รอบแข่งขัน</legend>
                  {eventSessions.map((session) => {
                    const remaining = getSessionAvailability(state, session.id)?.remaining ?? 0
                    return (
                      <div key={session.id} className={cn(
                        'block rounded-lg border p-3',
                        remaining === 0 ? 'bg-secondary' : 'hover:border-primary',
                        input.sessionId === session.id && 'border-primary bg-primary-soft',
                      )}>
                        <label className={cn('mb-2 flex min-h-11 flex-wrap items-center gap-2', remaining > 0 && 'cursor-pointer')}>
                          <input type="radio" name="session" value={session.id}
                            checked={input.sessionId === session.id} disabled={remaining === 0}
                            onChange={() => {
                              setInput({ ...input, sessionId: session.id })
                              if (isSessionError(error)) setError(null)
                            }}
                            className="size-4 accent-primary"
                          />
                          <span className="font-semibold">{session.label}</span>
                          <span className={cn('ms-auto text-xs font-semibold',
                            remaining === 0 ? 'text-accent-hover' : 'text-primary-hover')}>
                            {remaining === 0 ? 'เต็ม' : `เหลือ ${remaining} ที่`}
                          </span>
                        </label>
                        <SessionTiming session={session} />
                      </div>
                    )
                  })}
                  {isSessionError(error) && error && <p id="session-error" role="alert" className="text-sm text-accent-hover">{errors[error]}</p>}
                </fieldset>
                <div>
                  <label htmlFor="registration-email" className="font-semibold">อีเมลสำหรับติดต่อ</label>
                  <input id="registration-email" ref={emailField} type="email" autoComplete="email" required
                    value={input.contactEmail}
                    aria-invalid={error === 'INVALID_EMAIL' || undefined}
                    aria-describedby={error === 'INVALID_EMAIL' ? 'registration-email-error registration-email-help' : 'registration-email-help'}
                    onChange={(event) => {
                      setInput({ ...input, contactEmail: event.currentTarget.value })
                      if (error === 'INVALID_EMAIL') setError(null)
                    }}
                    className="mt-2 block min-h-11 w-full rounded-lg border border-input bg-card px-3 py-2 aria-invalid:border-accent"
                  />
                  {error === 'INVALID_EMAIL' && <p id="registration-email-error" role="alert" className="mt-1 text-sm text-accent-hover">{errors[error]}</p>}
                  <p id="registration-email-help" className="mt-1 text-sm text-secondary-text">ใช้ข้อมูลสมมติ เช่น nova@example.com</p>
                </div>
              </>
            ) : reviewSession && (
              <>
                <RegistrationDetails tournament={tournament} session={reviewSession} />
                <p className="text-sm text-secondary-text">อีเมลสำหรับติดต่อ <strong className="text-foreground">{input.contactEmail}</strong></p>
              </>
            )}

            {canRegister && error && error !== 'INVALID_EMAIL' && !isSessionError(error) && (
              <p role="alert" className="rounded-lg bg-accent-soft px-3 py-2 text-sm text-accent-hover">{errors[error]}</p>
            )}
          </section>
          {canRegister && (
            <RegistrationActions>
              {phase === 'review' && (
                <Button variant="secondary" onClick={() => { setError(null); setStep('entry') }}>แก้ไขข้อมูล</Button>
              )}
              <Button type="submit" disabled={phase === 'entry' && event.availability.remaining === 0}>
                {phase === 'entry' ? 'ตรวจข้อมูล' : 'ยืนยันสมัคร'}
              </Button>
            </RegistrationActions>
          )}
        </form>
      )}
    </div>
  )
}
