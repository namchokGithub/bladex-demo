export type GameId = 'beyblade-x' | 'card-games'
export type DemoRole = 'customer' | 'admin'
export type TournamentStatus = 'registration-open' | 'registration-closed' | 'in-progress' | 'completed'

export interface Tournament {
  id: string
  gameId: GameId
  title: string
  status: TournamentStatus
  startsAt: string
  venue: string
  feeThb: number
  registrationClosesAt: string | null
  announcement: string
  organizer: string
  rules: string
  eligibility: string
  prizes: string
}

export interface Session {
  id: string
  tournamentId: string
  label: string
  capacity: number
  checkInAt: string
  startsAt: string
  checkInLocation: string
}

export interface Registration {
  id: string
  tournamentId: string
  sessionId: string
  playerId: string
  createdAt: string
  contactEmail: string
}

export interface RegisterInput {
  tournamentId: string
  sessionId: string
  contactEmail: string
}

export type RegistrationError =
  | 'NOT_CUSTOMER'
  | 'TOURNAMENT_NOT_FOUND'
  | 'REGISTRATION_CLOSED'
  | 'ALREADY_REGISTERED'
  | 'SESSION_NOT_FOUND'
  | 'SESSION_FULL'
  | 'INVALID_EMAIL'
  | 'STORAGE_UNAVAILABLE'

export type Result<Value, ErrorCode extends string> =
  | { ok: true; value: Value }
  | { ok: false; error: ErrorCode }

export type MatchSlot =
  | { kind: 'player'; playerId: string }
  | { kind: 'winner'; winnerOfMatchId: string }

export interface Match {
  id: string
  tournamentId: string
  label: string
  round: 'quarterfinal' | 'semifinal' | 'final'
  startsAt: string
  station: number
  slots: readonly [MatchSlot, MatchSlot]
}

export interface MatchResult {
  matchId: string
  scores: readonly [number, number]
  winnerId: string
  recordedAt: string
}

export interface RecordResultInput {
  tournamentId: string
  matchId: string
  scores: MatchResult['scores']
}

export type MatchResultError =
  | 'NOT_ADMIN'
  | 'MATCH_NOT_FOUND'
  | 'MATCH_NOT_READY'
  | 'INVALID_SCORE'
  | 'ALREADY_RECORDED'
  | 'STORAGE_UNAVAILABLE'

export interface Player {
  id: string
  name: string
  gameId: GameId
  stats?: { completedEvents: number; wins: number; losses: number }
  history?: readonly { tournamentId: string; place: number; points: number }[]
}

export interface RankingEntry {
  playerId: string
  gameId: GameId
  season: number
  points: number
  tier: string
  completedEvents: number
}

export interface DemoData {
  readonly role: DemoRole
  readonly registrations: readonly Registration[]
  readonly announcements: Readonly<Record<string, string>>
  readonly results: readonly MatchResult[]
}

export interface DemoState extends DemoData {
  readonly storageStatus: 'ready' | 'recovered' | 'unavailable'
}

export interface SessionAvailability {
  capacity: number
  registered: number
  remaining: number
}
