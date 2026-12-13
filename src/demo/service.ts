import { DEMO_NOW, DEMO_PLAYER_ID, matches, players, seededRegistrations, seededResults, sessions, tournaments } from './fixtures'
import { getBrowserStorage, readDemoData, removeDemoData, writeDemoData } from './storage'
import type { DemoStorage } from './storage'
import type {
  DemoData, DemoRole, DemoState, Match, MatchResult, MatchResultError, MatchSlot, Player,
  RecordResultInput, RegisterInput, Registration, RegistrationError, Result,
  Session, SessionAvailability, Tournament,
} from './types'

const initialData: DemoData = {
  role: 'customer',
  registrations: [],
  announcements: {},
  results: [],
}

type AnnouncementError = 'NOT_ADMIN' | 'TOURNAMENT_NOT_FOUND' | 'STORAGE_UNAVAILABLE'

function readSnapshot(storage: DemoStorage | undefined): DemoState {
  const stored = readDemoData(storage)
  return {
    ...(stored.status === 'loaded' ? stored.data : initialData),
    storageStatus: stored.status === 'loaded' || stored.status === 'empty' ? 'ready' : stored.status,
  }
}

export function createDemoService(storage: DemoStorage | undefined) {
  const listeners = new Set<() => void>()
  let snapshot = readSnapshot(storage)

  function publish(next: DemoState) {
    snapshot = next
    listeners.forEach((listener) => listener())
  }

  function persistDemoData(data: DemoData): boolean {
    if (!writeDemoData(storage, data)) return false

    publish({ ...data, storageStatus: 'ready' })
    return true
  }

  return {
    getSnapshot: (): DemoState => snapshot,
    subscribe(listener: () => void): () => void {
      listeners.add(listener)
      return () => {
        listeners.delete(listener)
      }
    },
    persistDemoData,
    resetDemo(): Result<void, 'STORAGE_UNAVAILABLE'> {
      if (!removeDemoData(storage)) return { ok: false, error: 'STORAGE_UNAVAILABLE' }

      publish({ ...initialData, storageStatus: 'ready' })
      return { ok: true, value: undefined }
    },
    setRole(role: DemoRole): Result<DemoRole, 'STORAGE_UNAVAILABLE'> {
      const latest = readSnapshot(storage)
      if (latest.storageStatus === 'unavailable') return { ok: false, error: 'STORAGE_UNAVAILABLE' }

      return persistDemoData({ ...latest, role })
        ? { ok: true, value: role }
        : { ok: false, error: 'STORAGE_UNAVAILABLE' }
    },
    updateAnnouncement(tournamentId: string, text: string): Result<string, AnnouncementError> {
      const latest = readSnapshot(storage)
      if (latest.storageStatus === 'unavailable') return { ok: false, error: 'STORAGE_UNAVAILABLE' }
      if (latest.role !== 'admin') return { ok: false, error: 'NOT_ADMIN' }
      if (!tournaments.some(({ id }) => id === tournamentId)) {
        return { ok: false, error: 'TOURNAMENT_NOT_FOUND' }
      }

      const announcement = text.trim()
      const announcements = { ...latest.announcements, [tournamentId]: announcement }
      return persistDemoData({ ...latest, announcements })
        ? { ok: true, value: announcement }
        : { ok: false, error: 'STORAGE_UNAVAILABLE' }
    },
    previewResult(input: RecordResultInput): Result<ResultPreview, MatchResultError> {
      return reviewMatchResult(snapshot, input)
    },
    recordResult(input: RecordResultInput): Result<MatchResult, MatchResultError> {
      const latest = readSnapshot(storage)
      if (latest.storageStatus === 'unavailable') return { ok: false, error: 'STORAGE_UNAVAILABLE' }

      const preview = reviewMatchResult(latest, input)
      if (!preview.ok) {
        if (JSON.stringify(latest) !== JSON.stringify(snapshot)) publish(latest)
        return preview
      }

      const { match, scores, winner } = preview.value
      const result: MatchResult = {
        matchId: match.id,
        scores,
        winnerId: winner.id,
        recordedAt: Date.parse(match.startsAt) > Date.parse(DEMO_NOW) ? match.startsAt : DEMO_NOW,
      }
      return persistDemoData({ ...latest, results: [...latest.results, result] })
        ? { ok: true, value: result }
        : { ok: false, error: 'STORAGE_UNAVAILABLE' }
    },
    register(input: RegisterInput): Result<Registration, RegistrationError> {
      const latest = readSnapshot(storage)
      if (latest.storageStatus === 'unavailable') return { ok: false, error: 'STORAGE_UNAVAILABLE' }

      const review = reviewRegistration(latest, input)
      if (!review.ok) {
        if (JSON.stringify(latest) !== JSON.stringify(snapshot)) publish(latest)
        return review
      }

      const { tournament, session, contactEmail } = review.value
      const eventRegistrations = allRegistrations(latest).filter((entry) => entry.tournamentId === tournament.id)
      const prefix = eventRegistrations[0]?.id.replace(/-\d+$/, '') ?? tournament.id.toUpperCase()
      const usedIds = new Set(eventRegistrations.map(({ id }) => id))
      let sequence = eventRegistrations.length + 1
      let id = `${prefix}-${String(sequence).padStart(4, '0')}`
      while (usedIds.has(id)) {
        sequence += 1
        id = `${prefix}-${String(sequence).padStart(4, '0')}`
      }

      const registration: Registration = {
        id,
        tournamentId: tournament.id,
        sessionId: session.id,
        playerId: DEMO_PLAYER_ID,
        createdAt: DEMO_NOW,
        contactEmail,
      }

      return persistDemoData({ ...latest, registrations: [...latest.registrations, registration] })
        ? { ok: true, value: registration }
        : { ok: false, error: 'STORAGE_UNAVAILABLE' }
    },
  }
}

export const {
  getSnapshot, subscribe, persistDemoData, resetDemo, register, setRole, updateAnnouncement, previewResult, recordResult,
} =
  createDemoService(getBrowserStorage())

function allRegistrations(state: DemoState) {
  return [...seededRegistrations, ...state.registrations]
}

export function getOwnRegistrations(state: DemoState, playerId: string) {
  if (state.role !== 'customer' || playerId !== DEMO_PLAYER_ID) return []

  return allRegistrations(state)
    .filter((registration) => registration.playerId === playerId)
    .sort((first, second) => Date.parse(second.createdAt) - Date.parse(first.createdAt))
}

export interface AdminRegistrationRow {
  id: string
  playerName: string
  sessionId: string
  sessionLabel: string
}

export function getAdminRegistrationRows(state: DemoState, tournamentId: string): AdminRegistrationRow[] {
  if (state.role !== 'admin') return []

  return allRegistrations(state)
    .filter((registration) => registration.tournamentId === tournamentId)
    .sort((first, second) => Date.parse(second.createdAt) - Date.parse(first.createdAt))
    .map(({ id, playerId, sessionId }) => ({
      id,
      playerName: players.find((player) => player.id === playerId)?.name ?? playerId,
      sessionId,
      sessionLabel: sessions.find((session) => session.id === sessionId && session.tournamentId === tournamentId)?.label ?? sessionId,
    }))
}

function getAvailability(state: DemoState, session: Session): SessionAvailability {
  const registered = allRegistrations(state)
    .filter((registration) => registration.sessionId === session.id).length

  return { capacity: session.capacity, registered, remaining: Math.max(0, session.capacity - registered) }
}

export function getSessionAvailability(state: DemoState, sessionId: string): SessionAvailability | undefined {
  const session = sessions.find(({ id }) => id === sessionId)
  return session && getAvailability(state, session)
}

export function getTournamentAvailability(state: DemoState, tournamentId: string): SessionAvailability {
  return sessions
    .filter((session) => session.tournamentId === tournamentId)
    .map((session) => getAvailability(state, session))
    .reduce((total, session) => ({
      capacity: total.capacity + session.capacity,
      registered: total.registered + session.registered,
      remaining: total.remaining + session.remaining,
    }), { capacity: 0, registered: 0, remaining: 0 })
}

export type TournamentView = Tournament & {
  availability: SessionAvailability
  listingStatus: Tournament['status'] | 'full'
}

export function getTournamentView(state: DemoState, tournament: Tournament): TournamentView {
  const availability = getTournamentAvailability(state, tournament.id)
  let listingStatus: TournamentView['listingStatus'] = tournament.status
  if (tournament.status === 'registration-open') {
    const deadline = tournament.registrationClosesAt
    if (deadline && Date.parse(deadline) <= Date.parse(DEMO_NOW)) {
      listingStatus = 'registration-closed'
    } else if (availability.remaining === 0) {
      listingStatus = 'full'
    }
  }

  return {
    ...tournament,
    announcement: Object.hasOwn(state.announcements, tournament.id)
      ? state.announcements[tournament.id]
      : tournament.announcement,
    availability,
    listingStatus,
  }
}

type RegistrationReview = { tournament: Tournament; session: Session; contactEmail: string }

export function reviewRegistration(
  state: DemoState,
  input: RegisterInput,
): Result<RegistrationReview, RegistrationError> {
  if (state.role !== 'customer') return { ok: false, error: 'NOT_CUSTOMER' }

  const tournament = tournaments.find((event) => event.id === input.tournamentId)
  if (!tournament) return { ok: false, error: 'TOURNAMENT_NOT_FOUND' }
  if (getOwnRegistrations(state, DEMO_PLAYER_ID).some((entry) => entry.tournamentId === tournament.id)) {
    return { ok: false, error: 'ALREADY_REGISTERED' }
  }

  const status = getTournamentView(state, tournament).listingStatus
  if (status !== 'registration-open' && status !== 'full') return { ok: false, error: 'REGISTRATION_CLOSED' }

  const session = sessions.find((entry) => entry.id === input.sessionId && entry.tournamentId === tournament.id)
  if (!session) return { ok: false, error: 'SESSION_NOT_FOUND' }
  if (getAvailability(state, session).remaining === 0) return { ok: false, error: 'SESSION_FULL' }

  const contactEmail = input.contactEmail.trim()
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail)) return { ok: false, error: 'INVALID_EMAIL' }

  return { ok: true, value: { tournament, session, contactEmail } }
}

export function getTournamentEntrants(state: DemoState, tournamentId: string) {
  const entrants = new Set(allRegistrations(state)
    .filter((registration) => registration.tournamentId === tournamentId)
    .map((registration) => registration.playerId))

  return players
    .filter((player) => entrants.has(player.id))
    .map(({ id, name }) => ({ id, name }))
}

type ResolvedMatchSlot =
  | { kind: 'player'; player: Player }
  | { kind: 'pending'; sourceLabel: string }

export interface MatchView {
  match: Match
  sides: readonly [ResolvedMatchSlot, ResolvedMatchSlot]
  status: 'scheduled' | 'in-progress' | 'completed'
  result: MatchResult | undefined
}

export interface ResultPreview {
  match: Match
  winner: Player
  scores: MatchResult['scores']
  next?: { match: Match; opponent: ResolvedMatchSlot }
}

function findResult(state: DemoState, matchId: string) {
  return seededResults.find((result) => result.matchId === matchId) ??
    state.results.find((result) => result.matchId === matchId)
}

export function getPendingMatchCount(state: DemoState, tournamentId: string) {
  return matches.filter((match) => match.tournamentId === tournamentId && !findResult(state, match.id)).length
}

function resolveSlot(state: DemoState, slot: MatchSlot): ResolvedMatchSlot {
  let playerId: string
  if (slot.kind === 'player') {
    playerId = slot.playerId
  } else {
    const result = findResult(state, slot.winnerOfMatchId)
    if (!result) {
      const source = matches.find(({ id }) => id === slot.winnerOfMatchId)
      return { kind: 'pending', sourceLabel: source?.label ?? slot.winnerOfMatchId }
    }
    playerId = result.winnerId
  }

  const player = players.find(({ id }) => id === playerId)
  return player ? { kind: 'player', player } : { kind: 'pending', sourceLabel: playerId }
}

function buildMatchView(state: DemoState, match: Match): MatchView {
  const sides = [resolveSlot(state, match.slots[0]), resolveSlot(state, match.slots[1])] as const
  const result = findResult(state, match.id)
  const started = sides.every((side) => side.kind === 'player') && Date.parse(match.startsAt) <= Date.parse(DEMO_NOW)
  return {
    match,
    sides,
    result,
    status: result ? 'completed' : started ? 'in-progress' : 'scheduled',
  }
}

export function getMatchView(state: DemoState, matchId: string): MatchView | undefined {
  const match = matches.find(({ id }) => id === matchId)
  return match && buildMatchView(state, match)
}

export function getTournamentMatches(state: DemoState, tournamentId: string): MatchView[] {
  return matches
    .filter((match) => match.tournamentId === tournamentId)
    .sort((first, second) => Date.parse(first.startsAt) - Date.parse(second.startsAt))
    .map((match) => buildMatchView(state, match))
}

export function getPlayerMatch(state: DemoState, tournamentId: string, playerId: string): MatchView | undefined {
  const playerMatches = getTournamentMatches(state, tournamentId)
    .filter((view) => view.sides.some((side) => side.kind === 'player' && side.player.id === playerId))
  return playerMatches.find((view) => !view.result) ?? playerMatches.at(-1)
}

function reviewMatchResult(state: DemoState, input: RecordResultInput): Result<ResultPreview, MatchResultError> {
  if (state.role !== 'admin') return { ok: false, error: 'NOT_ADMIN' }

  const view = getMatchView(state, input.matchId)
  if (!view || view.match.tournamentId !== input.tournamentId) return { ok: false, error: 'MATCH_NOT_FOUND' }
  if (view.result) return { ok: false, error: 'ALREADY_RECORDED' }

  const [first, second] = view.sides
  const event = tournaments.find(({ id }) => id === input.tournamentId)
  if (event?.status !== 'in-progress' || first.kind !== 'player' || second.kind !== 'player') {
    return { ok: false, error: 'MATCH_NOT_READY' }
  }

  const [firstScore, secondScore] = input.scores
  if (!input.scores.every((score) => Number.isSafeInteger(score) && score >= 0) || firstScore === secondScore) {
    return { ok: false, error: 'INVALID_SCORE' }
  }

  const winner = firstScore > secondScore ? first.player : second.player
  const feedsFromMatch = (slot: MatchSlot) => slot.kind === 'winner' && slot.winnerOfMatchId === view.match.id
  const next = matches.find((match) =>
    match.tournamentId === view.match.tournamentId && match.slots.some(feedsFromMatch))
  return {
    ok: true,
    value: {
      match: view.match,
      winner,
      scores: input.scores,
      next: next && {
        match: next,
        opponent: resolveSlot(state, feedsFromMatch(next.slots[0]) ? next.slots[1] : next.slots[0]),
      },
    },
  }
}

export function getNextMatch(state: DemoState, playerId: string) {
  return matches
    .filter((match) => Date.parse(match.startsAt) >= Date.parse(DEMO_NOW))
    .sort((first, second) => Date.parse(first.startsAt) - Date.parse(second.startsAt))
    .map((match) => getMatchView(state, match.id))
    .find((view) => view && !view.result &&
      view.sides.some((side) => side.kind === 'player' && side.player.id === playerId))
}
