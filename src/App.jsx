import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { AnimatePresence } from 'framer-motion'
import HomePage from './pages/HomePage'
import FindSectionPage from './pages/FindSectionPage'
import SectionResultPage from './pages/SectionResultPage'
import ComingSoonPage from './pages/ComingSoonPage'
import AdminPage from './pages/AdminPage'
import SchoolWallPage from './pages/SchoolWallPage'
import AchievementsPage from './pages/AchievementsPage'
import StudentLeadersPage from './pages/StudentLeadersPage'
import CreditsPage from './pages/CreditsPage'
import Navbar from './components/Navbar'
import { AuthProvider } from './context/AuthContext'

function AnimatedRoutes() {
  const location = useLocation()
  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<Navigate to="/home" replace />} />
        <Route path="/home" element={<HomePage />} />
        <Route path="/home/find-section" element={<FindSectionPage />} />
        <Route path="/home/find-section/:sectionId" element={<SectionResultPage />} />
        <Route path="/home/admin" element={<AdminPage />} />
        <Route path="/home/wall" element={<SchoolWallPage />} />
        <Route path="/home/achievements" element={<AchievementsPage />} />
        <Route path="/home/leaders" element={<StudentLeadersPage />} />
        <Route path="/home/credits" element={<CreditsPage />} />
        <Route path="/home/more-features" element={<ComingSoonPage />} />
      </Routes>
    </AnimatePresence>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <Navbar />
      <AnimatedRoutes />
    </AuthProvider>
  )
}

