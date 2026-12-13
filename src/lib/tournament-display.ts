import { DEMO_TIME_ZONE } from '@/demo/fixtures'
import type { MatchView, TournamentView } from '@/demo/service'
import type { GameId, Match, Tournament } from '@/demo/types'

export const gameLabels: Record<GameId, string> = {
  'beyblade-x': 'Beyblade X',
  'card-games': 'Card Games',
}

export const statusLabels: Record<TournamentView['listingStatus'], string> = {
  'registration-open': 'เปิดรับสมัคร',
  full: 'เต็ม',
  'registration-closed': 'ปิดรับสมัคร',
  'in-progress': 'กำลังแข่งขัน',
  completed: 'จบแล้ว',
}

export const roundLabels: Record<Match['round'], string> = {
  quarterfinal: 'รอบก่อนรองชนะเลิศ',
  semifinal: 'รอบรองชนะเลิศ',
  final: 'รอบชิงชนะเลิศ',
}

export function matchSideLabel(side: MatchView['sides'][number]) {
  return side.kind === 'player' ? side.player.name : `รอผู้ชนะ ${side.sourceLabel}`
}

export function matchViewLink(tournamentId: string, page: 'matches' | 'bracket', matchId?: string) {
  return {
    pathname: `/tournaments/${tournamentId}/${page}`,
    search: matchId ? new URLSearchParams({ match: matchId }).toString() : '',
  }
}

const dateFormat = new Intl.DateTimeFormat('th-TH-u-ca-gregory', {
  dateStyle: 'medium',
  timeZone: DEMO_TIME_ZONE,
})

const timeFormat = new Intl.DateTimeFormat('th-TH', {
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
  timeZone: DEMO_TIME_ZONE,
})

export const dateKey = (date: string) => date.slice(0, 10)
export const formatDate = (date: string) => dateFormat.format(new Date(date))
export const formatTime = (date: string) => `${timeFormat.format(new Date(date))} น.`
export const formatFee = (fee: number) => fee === 0 ? 'ฟรี' : `${fee.toLocaleString('th-TH')} บาท`

export function isCalendarDate(value: string | null): value is string {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const time = Date.parse(value)
  return Number.isFinite(time) && dateKey(new Date(time).toISOString()) === value
}

export function tournamentScheduleLink(tournament: Tournament, date = tournament.startsAt, matchId?: string) {
  const search = new URLSearchParams({ date: dateKey(date), tournament: tournament.id })
  if (matchId) search.set('match', matchId)
  return { pathname: '/schedule', search: search.toString() }
}
