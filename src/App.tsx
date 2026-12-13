import { Link, Route, Routes } from 'react-router'
import { buttonVariants } from '@/components/ui/button'
import { useDemo } from '@/demo/use-demo'
import { AdminLayout } from '@/layouts/AdminLayout'
import { CustomerLayout } from '@/layouts/CustomerLayout'
import { AdminPage } from '@/pages/AdminPage'
import { BracketPage } from '@/pages/BracketPage'
import { HomePage } from '@/pages/HomePage'
import { MatchesPage } from '@/pages/MatchesPage'
import { PlayerProfilePage } from '@/pages/PlayerProfilePage'
import { RegistrationPage } from '@/pages/RegistrationPage'
import { RankingsPage } from '@/pages/RankingsPage'
import { SchedulePage } from '@/pages/SchedulePage'
import { TournamentDetailsPage } from '@/pages/TournamentDetailsPage'
import { TournamentsPage } from '@/pages/TournamentsPage'

function NotFoundPage() {
  return (
    <section className="rounded-xl border bg-card p-6 sm:p-8">
      <h1 className="text-2xl font-bold sm:text-3xl">ไม่พบหน้านี้</h1>
      <Link className={buttonVariants('secondary', 'mt-5')} to="/">
        กลับหน้าแรก
      </Link>
    </section>
  )
}

function DemoStorageNotice() {
  const { storageStatus } = useDemo()
  if (storageStatus === 'ready') return null

  return (
    <p role="status" className="border-b bg-primary-soft px-4 py-2 text-center text-sm text-primary-active">
      {storageStatus === 'recovered'
        ? 'อ่านข้อมูลที่บันทึกไว้ไม่ได้ ขณะนี้แสดงข้อมูลตั้งต้น'
        : 'พื้นที่จัดเก็บในเบราว์เซอร์ไม่พร้อมใช้งาน ขณะนี้แสดงข้อมูลตั้งต้น'}
    </p>
  )
}

export function App() {
  return (
    <>
      <DemoStorageNotice />
      <Routes>
        <Route element={<CustomerLayout />}>
          <Route index element={<HomePage />} />
          <Route path="tournaments" element={<TournamentsPage />} />
          <Route path="tournaments/:tournamentId" element={<TournamentDetailsPage />} />
          <Route path="tournaments/:tournamentId/register" element={<RegistrationPage />} />
          <Route path="tournaments/:tournamentId/matches" element={<MatchesPage />} />
          <Route path="tournaments/:tournamentId/bracket" element={<BracketPage />} />
          <Route path="schedule" element={<SchedulePage />} />
          <Route path="rankings" element={<RankingsPage />} />
          <Route path="players/:playerId" element={<PlayerProfilePage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
        <Route path="admin" element={<AdminLayout />}>
          <Route index element={<AdminPage />} />
        </Route>
      </Routes>
    </>
  )
}
