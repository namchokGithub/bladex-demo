import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link } from 'react-router'
import { MatchCard } from '@/components/MatchCard'
import { Button, buttonVariants } from '@/components/ui/button'
import { getTournamentMatches, previewResult, recordResult } from '@/demo/service'
import type { ResultPreview } from '@/demo/service'
import type { MatchResultError, RecordResultInput, Tournament } from '@/demo/types'
import { useDemo } from '@/demo/use-demo'
import { matchSideLabel, matchViewLink, roundLabels } from '@/lib/tournament-display'

const errors: Record<MatchResultError, string> = {
  NOT_ADMIN: 'กรุณาสลับเป็นโหมดผู้จัดก่อนบันทึกผล',
  MATCH_NOT_FOUND: 'กรุณาเลือกคู่แข่งขัน',
  MATCH_NOT_READY: 'คู่นี้ยังไม่พร้อมบันทึกผล',
  INVALID_SCORE: 'กรอกคะแนนเป็นจำนวนเต็มตั้งแต่ 0 ขึ้นไป และคะแนนทั้งสองฝั่งต้องไม่เสมอ',
  ALREADY_RECORDED: 'คู่นี้มีผลยืนยันแล้ว',
  STORAGE_UNAVAILABLE: 'บันทึกผลไม่ได้ กรุณาลองอีกครั้ง',
}

function parseScore(value: string) {
  return value.trim() === '' ? Number.NaN : Number(value)
}

export function MatchResultForm({ tournament }: { tournament: Tournament }) {
  const state = useDemo()
  const [matchId, setMatchId] = useState('')
  const [firstScore, setFirstScore] = useState('')
  const [secondScore, setSecondScore] = useState('')
  const [preview, setPreview] = useState<ResultPreview | null>(null)
  const [error, setError] = useState<MatchResultError | null>(null)
  const [savedId, setSavedId] = useState('')
  const views = getTournamentMatches(state, tournament.id)
  const ready = views.filter((view) => tournament.status === 'in-progress' && !view.result &&
    view.sides.every((side) => side.kind === 'player'))
  const recorded = views
    .filter((view) => view.result)
    .sort((first, second) => Date.parse(second.result?.recordedAt ?? '') - Date.parse(first.result?.recordedAt ?? ''))
  const selected = ready.find((view) => view.match.id === matchId)
  const saved = recorded.find((view) => view.match.id === savedId)

  function changeMatch(nextId: string) {
    setMatchId(nextId)
    setFirstScore('')
    setSecondScore('')
    setPreview(null)
    setError(null)
    setSavedId('')
  }

  function review(form: FormEvent<HTMLFormElement>) {
    form.preventDefault()
    const input: RecordResultInput = {
      tournamentId: tournament.id,
      matchId,
      scores: [parseScore(firstScore), parseScore(secondScore)],
    }
    const result = previewResult(input)
    setError(result.ok ? null : result.error)
    if (result.ok) setPreview(result.value)
  }

  function confirm() {
    if (!preview) return
    const result = recordResult({ tournamentId: tournament.id, matchId: preview.match.id, scores: preview.scores })
    if (!result.ok) {
      setError(result.error)
      if (result.error !== 'STORAGE_UNAVAILABLE') setPreview(null)
      return
    }

    changeMatch('')
    setSavedId(result.value.matchId)
  }

  return (
    <div className="space-y-5">
      <section aria-labelledby="record-result" className="space-y-4 rounded-xl border bg-card p-4 shadow-sm sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 id="record-result" className="text-xl font-bold">บันทึกผลการแข่งขัน</h2>
          {views.length > 0 && (
            <Link to={matchViewLink(tournament.id, 'bracket', preview?.next?.match.id ?? savedId)}
              className={buttonVariants('secondary')}>
              ดูสายแข่ง
            </Link>
          )}
        </div>
        {saved && (
          <p role="status" className="rounded-lg bg-primary-soft px-3 py-2 text-sm font-semibold text-primary-active">
            บันทึกผล {saved.match.label} แล้ว · {saved.sides.map(matchSideLabel).join(' พบ ')} · {saved.result?.scores.join('–')}
          </p>
        )}
        {preview ? (
          <section aria-label="ตรวจผลการแข่งขัน" className="space-y-3 rounded-xl border border-primary/20 bg-primary-soft p-4">
            <h3 className="font-bold">ตรวจผลก่อนยืนยัน</h3>
            <p className="text-lg font-bold text-primary-active">{preview.winner.name} ชนะ {preview.scores.join('–')}</p>
            {preview.next && (
              <p className="text-sm text-secondary-text">
                {preview.next.match.round === 'final' ? 'เข้าชิงกับ' : 'เข้ารอบพบ'} {matchSideLabel(preview.next.opponent)}
                {' · '}{roundLabels[preview.next.match.round]} · สนาม {preview.next.match.station}
              </p>
            )}
            <div className="flex flex-wrap gap-2">
              <Button onClick={confirm}>ยืนยันผล</Button>
              <Button variant="secondary" onClick={() => { setPreview(null); setError(null) }}>ยกเลิก</Button>
            </div>
          </section>
        ) : ready.length > 0 ? (
          <form noValidate onSubmit={review} className="space-y-4">
            <label className="flex max-w-lg flex-col gap-1 text-sm font-medium">
              เลือกคู่แข่งขัน
              <select value={selected?.match.id ?? ''} onChange={(event) => changeMatch(event.currentTarget.value)}
                className="min-h-11 min-w-0 rounded-lg border border-input bg-card px-3">
                <option value="">เลือกคู่ที่พร้อมบันทึกผล</option>
                {ready.map((view) => (
                  <option key={view.match.id} value={view.match.id}>
                    {view.match.label} · {view.sides.map(matchSideLabel).join(' พบ ')}
                  </option>
                ))}
              </select>
            </label>
            {selected && (
              <div className="grid max-w-lg grid-cols-2 gap-3">
                <label className="flex min-w-0 flex-col gap-1 text-sm font-medium">
                  คะแนน {matchSideLabel(selected.sides[0])}
                  <input type="number" min={0} step={1} required value={firstScore}
                    onChange={(event) => { setFirstScore(event.currentTarget.value); setError(null) }}
                    aria-invalid={error === 'INVALID_SCORE' || undefined}
                    aria-describedby={error === 'INVALID_SCORE' ? 'result-error' : undefined}
                    className="min-h-11 min-w-0 rounded-lg border border-input px-3 tabular-nums aria-invalid:border-accent" />
                </label>
                <label className="flex min-w-0 flex-col gap-1 text-sm font-medium">
                  คะแนน {matchSideLabel(selected.sides[1])}
                  <input type="number" min={0} step={1} required value={secondScore}
                    onChange={(event) => { setSecondScore(event.currentTarget.value); setError(null) }}
                    aria-invalid={error === 'INVALID_SCORE' || undefined}
                    aria-describedby={error === 'INVALID_SCORE' ? 'result-error' : undefined}
                    className="min-h-11 min-w-0 rounded-lg border border-input px-3 tabular-nums aria-invalid:border-accent" />
                </label>
              </div>
            )}
            {error === 'INVALID_SCORE' && <p id="result-error" role="alert" className="text-sm text-accent-hover">{errors[error]}</p>}
            <Button type="submit" disabled={!selected}>ตรวจผลการแข่งขัน</Button>
          </form>
        ) : (
          <p className="text-sm text-secondary-text">ยังไม่มีคู่ที่พร้อมบันทึกผล</p>
        )}
        {error && error !== 'INVALID_SCORE' && (
          <p role="alert" className="rounded-lg bg-accent-soft px-3 py-2 text-sm text-accent-hover">{errors[error]}</p>
        )}
      </section>
      {recorded.length > 0 && (
        <section aria-labelledby="recorded-results" className="space-y-3">
          <h2 id="recorded-results" className="text-xl font-bold">ผลที่บันทึกแล้ว</h2>
          <div className="grid gap-3 lg:grid-cols-2">
            {recorded.map((view) => <MatchCard key={view.match.id} view={view} highlighted={view.match.id === savedId} />)}
          </div>
        </section>
      )}
    </div>
  )
}
