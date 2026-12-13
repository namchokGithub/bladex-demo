import { matches, players, seededRegistrations, seededResults, sessions } from './fixtures'
import { getBrowserStorage, readDemoData, writeDemoData } from './storage'
import type { DemoStorage } from './storage'
import type { DemoData, DemoState, MatchSlot, Player, Session, SessionAvailability } from './types'

const initialData: DemoData = {
  role: 'customer',
  registrations: [],
  announcements: {},
  results: [],
}

export function createDemoService(storage: DemoStorage | undefined) {
  const stored = readDemoData(storage)
  const listeners = new Set<() => void>()
  let snapshot: DemoState = {
    ...(stored.status === 'loaded' ? stored.data : initialData),
    storageStatus: stored.status === 'loaded' || stored.status === 'empty' ? 'ready' : stored.status,
  }

  return {
    getSnapshot: (): DemoState => snapshot,
    subscribe(listener: () => void): () => void {
      listeners.add(listener)
      return () => {
        listeners.delete(listener)
      }
    },
    persistDemoData(data: DemoData): boolean {
      if (!writeDemoData(storage, data)) return false

      snapshot = { ...data, storageStatus: 'ready' }
      listeners.forEach((listener) => listener())
      return true
    },
  }
}

export const { getSnapshot, subscribe, persistDemoData } = createDemoService(getBrowserStorage())

function getAvailability(state: DemoState, session: Session): SessionAvailability {
  const registered = [...seededRegistrations, ...state.registrations]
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

type ResolvedMatchSlot =
  | { kind: 'player'; player: Player }
  | { kind: 'pending'; sourceLabel: string }

function findResult(state: DemoState, matchId: string) {
  return seededResults.find((result) => result.matchId === matchId) ??
    state.results.find((result) => result.matchId === matchId)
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

export function getMatchView(state: DemoState, matchId: string) {
  const match = matches.find(({ id }) => id === matchId)
  if (!match) return undefined

  return {
    match,
    sides: [resolveSlot(state, match.slots[0]), resolveSlot(state, match.slots[1])] as const,
    result: findResult(state, match.id),
  }
}
