import type { Match, MatchResult, MatchSlot, Player, RankingEntry, Registration, Session, Tournament } from './types'

export const DEMO_NOW = '2026-12-13T14:00:00+07:00'
export const DEMO_SEASON = 2026
export const DEMO_PLAYER_ID = 'BX-017'
export const DEMO_TIME_ZONE = 'Asia/Bangkok'

export const tournaments: readonly Tournament[] = [
  {
    id: 'bangkok-x-open', gameId: 'beyblade-x', title: 'Bangkok X Open', status: 'registration-open',
    startsAt: '2026-12-20T10:00:00+07:00', venue: 'Bangkok Hall A', feeThb: 200,
    registrationClosesAt: '2026-12-19T18:00:00+07:00', announcement: 'รอบบ่ายเริ่มรายงานตัว 13:00 น.',
    organizer: 'BladeX Bangkok', rules: 'นำอุปกรณ์ Beyblade X ของตัวเองมาตรวจที่โต๊ะรายงานตัวก่อนเริ่มแข่ง',
    eligibility: 'ผู้เล่น Beyblade X ทุกระดับ', prizes: 'ถ้วยรางวัลและเหรียญสำหรับผู้เข้ารอบชิง',
  },
  {
    id: 'card-masters', gameId: 'card-games', title: 'Card Masters', status: 'registration-open',
    startsAt: '2026-12-21T11:00:00+07:00', venue: 'Card Studio', feeThb: 0,
    registrationClosesAt: '2026-12-20T18:00:00+07:00', announcement: '',
    organizer: 'Card Studio', rules: 'เตรียมเด็คและรายชื่อการ์ดสำหรับตรวจเมื่อรายงานตัว',
    eligibility: 'ผู้เล่นการ์ดเกมทุกระดับ', prizes: 'ของรางวัลจาก Card Studio สำหรับผู้เล่นสามอันดับแรก',
  },
  {
    id: 'x-rookie-day', gameId: 'beyblade-x', title: 'X Rookie Day', status: 'registration-open',
    startsAt: '2026-12-27T10:00:00+07:00', venue: 'Arena B', feeThb: 100,
    registrationClosesAt: '2026-12-26T18:00:00+07:00', announcement: '',
    organizer: 'BladeX Bangkok', rules: 'งานสำหรับผู้เล่นใหม่ กรุณารายงานตัวพร้อมอุปกรณ์ก่อนเริ่มแข่ง',
    eligibility: 'ผู้เล่น Beyblade X ที่เพิ่งเริ่มแข่งขัน', prizes: 'เหรียญสำหรับผู้เข้ารอบชิง',
  },
  {
    id: 'x-arena-cup', gameId: 'beyblade-x', title: 'X Arena Cup', status: 'in-progress',
    startsAt: '2026-12-13T13:00:00+07:00', venue: 'Arena A', feeThb: 150,
    registrationClosesAt: '2026-12-12T18:00:00+07:00', announcement: 'ติดตามรอบรองชนะเลิศและรอบชิงชนะเลิศได้ที่หน้าสายแข่ง',
    organizer: 'X Arena', rules: 'แข่งขันแบบแพ้คัดออก ผู้ชนะเข้ารอบถัดไป',
    eligibility: 'ผู้เล่นที่ยืนยันสิทธิ์เข้าแข่งขัน X Arena Cup', prizes: 'ถ้วย X Arena Cup สำหรับผู้ชนะ',
  },
  {
    id: 'x-weekly', gameId: 'beyblade-x', title: 'X Weekly', status: 'completed',
    startsAt: '2026-12-06T13:00:00+07:00', venue: 'Arena A', feeThb: 100,
    registrationClosesAt: '2026-12-05T18:00:00+07:00', announcement: '',
    organizer: 'X Arena', rules: 'แข่งขันแบบแพ้คัดออก',
    eligibility: 'ผู้เล่น Beyblade X ทุกระดับ', prizes: 'เหรียญสำหรับผู้เข้ารอบชิง',
  },
]

export const sessions: readonly Session[] = [
  { id: 'bangkok-x-open-am', tournamentId: 'bangkok-x-open', label: 'รอบเช้า', capacity: 16, checkInAt: '2026-12-20T09:00:00+07:00', startsAt: '2026-12-20T10:00:00+07:00', checkInLocation: 'โต๊ะ A' },
  { id: 'bangkok-x-open-pm', tournamentId: 'bangkok-x-open', label: 'รอบบ่าย', capacity: 16, checkInAt: '2026-12-20T13:00:00+07:00', startsAt: '2026-12-20T14:00:00+07:00', checkInLocation: 'โต๊ะ A' },
  { id: 'card-masters-main', tournamentId: 'card-masters', label: 'รอบหลัก', capacity: 24, checkInAt: '2026-12-21T10:00:00+07:00', startsAt: '2026-12-21T11:00:00+07:00', checkInLocation: 'จุดลงทะเบียน' },
  { id: 'x-rookie-day-main', tournamentId: 'x-rookie-day', label: 'รอบหลัก', capacity: 16, checkInAt: '2026-12-27T09:00:00+07:00', startsAt: '2026-12-27T10:00:00+07:00', checkInLocation: 'โต๊ะ B' },
  { id: 'x-arena-cup-main', tournamentId: 'x-arena-cup', label: 'รอบหลัก', capacity: 8, checkInAt: '2026-12-13T12:00:00+07:00', startsAt: '2026-12-13T13:00:00+07:00', checkInLocation: 'โต๊ะ Arena A' },
  { id: 'x-weekly-main', tournamentId: 'x-weekly', label: 'รอบหลัก', capacity: 2, checkInAt: '2026-12-06T12:00:00+07:00', startsAt: '2026-12-06T13:00:00+07:00', checkInLocation: 'โต๊ะ Arena A' },
]

const rinId = 'BX-001'
const kaiId = 'BX-002'
const arenaPlayerIds = [DEMO_PLAYER_ID, kaiId, rinId, 'BX-003', 'BX-004', 'BX-005', 'BX-006', 'BX-007']

const numberedPlayers = (count: number, idPrefix: string, namePrefix: string, gameId: Player['gameId']): Player[] =>
  Array.from({ length: count }, (_, index) => {
    const number = String(index + 1).padStart(2, '0')
    return { id: `${idPrefix}-${number}`, name: `${namePrefix} ${number}`, gameId }
  })

const bangkokPlayers = numberedPlayers(31, 'BKK-P', 'BLADER', 'beyblade-x')
const cardPlayers = numberedPlayers(9, 'CM-P', 'CARD', 'card-games')

export const players: readonly Player[] = [
  {
    id: DEMO_PLAYER_ID, name: 'NOVA', gameId: 'beyblade-x',
    stats: { completedEvents: 6, wins: 18, losses: 6 },
    history: [{ tournamentId: 'x-weekly', place: 2, points: 180 }],
  },
  { id: rinId, name: 'RIN', gameId: 'beyblade-x' },
  { id: kaiId, name: 'KAI', gameId: 'beyblade-x' },
  { id: 'BX-003', name: 'REI', gameId: 'beyblade-x' },
  { id: 'BX-004', name: 'ZEN', gameId: 'beyblade-x' },
  { id: 'BX-005', name: 'MICA', gameId: 'beyblade-x' },
  { id: 'BX-006', name: 'JET', gameId: 'beyblade-x' },
  { id: 'BX-007', name: 'LYNX', gameId: 'beyblade-x' },
  { id: 'CG-001', name: 'MINT', gameId: 'card-games' },
  { id: 'CG-002', name: 'ACE', gameId: 'card-games' },
  { id: 'CG-003', name: 'PLOY', gameId: 'card-games' },
  ...bangkokPlayers,
  ...cardPlayers,
]

function seedRegistrations(
  tournamentId: string,
  sessionId: string,
  playerIds: readonly string[],
  prefix: string,
  createdAt: string,
  offset = 0,
): Registration[] {
  return playerIds.map((playerId, index) => ({
    id: `${prefix}-${String(offset + index + 1).padStart(4, '0')}`,
    tournamentId,
    sessionId,
    playerId,
    createdAt,
    contactEmail: `${playerId.toLowerCase()}@example.com`,
  }))
}

const bangkokPlayerIds = bangkokPlayers.map(({ id }) => id)

export const seededRegistrations: readonly Registration[] = [
  ...seedRegistrations('bangkok-x-open', 'bangkok-x-open-am', bangkokPlayerIds.slice(0, 16), 'BX', '2026-12-12T10:00:00+07:00'),
  ...seedRegistrations('bangkok-x-open', 'bangkok-x-open-pm', bangkokPlayerIds.slice(16), 'BX', '2026-12-12T10:00:00+07:00', 16),
  ...seedRegistrations('card-masters', 'card-masters-main', ['CG-001', 'CG-002', 'CG-003', ...cardPlayers.map(({ id }) => id)], 'CM', '2026-12-12T10:00:00+07:00'),
  ...seedRegistrations('x-rookie-day', 'x-rookie-day-main', bangkokPlayerIds.slice(0, 16), 'XR', '2026-12-12T10:00:00+07:00'),
  ...seedRegistrations('x-arena-cup', 'x-arena-cup-main', arenaPlayerIds, 'XA', '2026-12-12T10:00:00+07:00'),
  ...seedRegistrations('x-weekly', 'x-weekly-main', [rinId, DEMO_PLAYER_ID], 'XW', '2026-12-05T10:00:00+07:00'),
]

const playerSlot = (playerId: string): MatchSlot => ({ kind: 'player', playerId })
const winnerSlot = (winnerOfMatchId: string): MatchSlot => ({ kind: 'winner', winnerOfMatchId })

export const matches: readonly Match[] = [
  { id: 'arena-qf1', tournamentId: 'x-arena-cup', label: 'QF1', round: 'quarterfinal', startsAt: '2026-12-13T13:00:00+07:00', station: 1, slots: [playerSlot(DEMO_PLAYER_ID), playerSlot('BX-004')] },
  { id: 'arena-qf2', tournamentId: 'x-arena-cup', label: 'QF2', round: 'quarterfinal', startsAt: '2026-12-13T13:00:00+07:00', station: 2, slots: [playerSlot(kaiId), playerSlot('BX-005')] },
  { id: 'arena-qf3', tournamentId: 'x-arena-cup', label: 'QF3', round: 'quarterfinal', startsAt: '2026-12-13T13:25:00+07:00', station: 1, slots: [playerSlot(rinId), playerSlot('BX-006')] },
  { id: 'arena-qf4', tournamentId: 'x-arena-cup', label: 'QF4', round: 'quarterfinal', startsAt: '2026-12-13T13:25:00+07:00', station: 2, slots: [playerSlot('BX-003'), playerSlot('BX-007')] },
  { id: 'arena-sf1', tournamentId: 'x-arena-cup', label: 'SF1', round: 'semifinal', startsAt: '2026-12-13T14:30:00+07:00', station: 2, slots: [winnerSlot('arena-qf1'), winnerSlot('arena-qf2')] },
  { id: 'arena-sf2', tournamentId: 'x-arena-cup', label: 'SF2', round: 'semifinal', startsAt: '2026-12-13T13:45:00+07:00', station: 1, slots: [winnerSlot('arena-qf3'), winnerSlot('arena-qf4')] },
  { id: 'arena-final', tournamentId: 'x-arena-cup', label: 'F1', round: 'final', startsAt: '2026-12-13T15:30:00+07:00', station: 1, slots: [winnerSlot('arena-sf1'), winnerSlot('arena-sf2')] },
  { id: 'weekly-final', tournamentId: 'x-weekly', label: 'F1', round: 'final', startsAt: '2026-12-06T13:00:00+07:00', station: 1, slots: [playerSlot(rinId), playerSlot(DEMO_PLAYER_ID)] },
]

export const seededResults: readonly MatchResult[] = [
  { matchId: 'arena-qf1', scores: [4, 1], winnerId: DEMO_PLAYER_ID, recordedAt: '2026-12-13T13:17:00+07:00' },
  { matchId: 'arena-qf2', scores: [4, 2], winnerId: kaiId, recordedAt: '2026-12-13T13:19:00+07:00' },
  { matchId: 'arena-qf3', scores: [4, 0], winnerId: rinId, recordedAt: '2026-12-13T13:38:00+07:00' },
  { matchId: 'arena-qf4', scores: [4, 1], winnerId: 'BX-003', recordedAt: '2026-12-13T13:39:00+07:00' },
  { matchId: 'arena-sf2', scores: [4, 2], winnerId: rinId, recordedAt: '2026-12-13T13:58:00+07:00' },
  { matchId: 'weekly-final', scores: [4, 3], winnerId: rinId, recordedAt: '2026-12-06T13:22:00+07:00' },
]

export const rankingEntries: readonly RankingEntry[] = [
  { playerId: rinId, gameId: 'beyblade-x', season: DEMO_SEASON, points: 1320, tier: 'Gold', completedEvents: 6 },
  { playerId: kaiId, gameId: 'beyblade-x', season: DEMO_SEASON, points: 1260, tier: 'Gold', completedEvents: 6 },
  { playerId: DEMO_PLAYER_ID, gameId: 'beyblade-x', season: DEMO_SEASON, points: 1240, tier: 'Gold', completedEvents: 6 },
  { playerId: 'CG-001', gameId: 'card-games', season: DEMO_SEASON, points: 980, tier: 'Gold', completedEvents: 5 },
  { playerId: 'CG-002', gameId: 'card-games', season: DEMO_SEASON, points: 920, tier: 'Gold', completedEvents: 5 },
  { playerId: 'CG-003', gameId: 'card-games', season: DEMO_SEASON, points: 870, tier: 'Silver', completedEvents: 4 },
]
