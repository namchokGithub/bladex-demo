import type { DemoData, MatchResult, Registration } from './types'

export const DEMO_STORAGE_KEY = 'bladex-demo:v1'
const storageVersion = 1

export type DemoStorage = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>

type LoadResult =
  | { status: 'empty' | 'recovered' | 'unavailable' }
  | { status: 'loaded'; data: DemoData }

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isText(value: unknown): value is string {
  return typeof value === 'string' && value.length > 0
}

function isTimestamp(value: unknown): value is string {
  return typeof value === 'string' && Number.isFinite(Date.parse(value))
}

function isRegistration(value: unknown): value is Registration {
  return isObject(value) && isText(value.id) && isText(value.tournamentId) &&
    isText(value.sessionId) && isText(value.playerId) && isText(value.contactEmail) &&
    isTimestamp(value.createdAt)
}

function isScore(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0
}

function isMatchResult(value: unknown): value is MatchResult {
  if (!isObject(value) || !Array.isArray(value.scores) || value.scores.length !== 2) return false

  const [first, second]: unknown[] = value.scores
  return isText(value.matchId) && isText(value.winnerId) && isTimestamp(value.recordedAt) &&
    isScore(first) && isScore(second) && first !== second
}

function isDemoData(value: unknown): value is DemoData {
  return isObject(value) &&
    (value.role === 'customer' || value.role === 'admin') &&
    Array.isArray(value.registrations) && value.registrations.every(isRegistration) &&
    isObject(value.announcements) && Object.values(value.announcements).every((text) => typeof text === 'string') &&
    Array.isArray(value.results) && value.results.every(isMatchResult)
}

export function getBrowserStorage(): DemoStorage | undefined {
  try {
    return typeof window === 'undefined' ? undefined : window.localStorage
  } catch {
    return undefined
  }
}

export function readDemoData(storage: DemoStorage | undefined): LoadResult {
  if (!storage) return { status: 'unavailable' }

  let stored: string | null
  try {
    stored = storage.getItem(DEMO_STORAGE_KEY)
  } catch {
    return { status: 'unavailable' }
  }

  if (stored === null) return { status: 'empty' }

  try {
    const value: unknown = JSON.parse(stored)
    if (isObject(value) && value.version === storageVersion && isDemoData(value.data)) {
      return { status: 'loaded', data: value.data }
    }
  } catch {
    return { status: 'recovered' }
  }

  return { status: 'recovered' }
}

export function writeDemoData(storage: DemoStorage | undefined, data: DemoData): boolean {
  if (!storage) return false

  const { role, registrations, announcements, results } = data
  try {
    storage.setItem(DEMO_STORAGE_KEY, JSON.stringify({
      version: storageVersion,
      data: { role, registrations, announcements, results },
    }))
    return true
  } catch {
    return false
  }
}

export function removeDemoData(storage: DemoStorage | undefined): boolean {
  if (!storage) return false

  try {
    storage.removeItem(DEMO_STORAGE_KEY)
    return true
  } catch {
    return false
  }
}
