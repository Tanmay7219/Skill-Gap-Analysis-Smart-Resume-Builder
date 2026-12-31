import { Navigate, Outlet, Route, Routes } from 'react-router-dom'
import { useUser } from './context/useUser'
import LandingPage from './pages/LandingPage'
import LoginPage from './pages/LoginPage'
import SignupPage from './pages/SignupPage'
import DashboardPage from './pages/DashboardPage'
import MyResumesPage from './pages/MyResumesPage'
import CreateResumePage from './pages/CreateResumePage'
import TemplatesPage from './pages/TemplatesPage'
import SkillGapPage from './pages/SkillGapPage'
import LearningPage from './pages/LearningPage'
import ProfilePage from './pages/ProfilePage'
import SettingsPage from './pages/SettingsPage'
import './App.css'

function RequireAuth() {
  const { isAuthenticated, authLoading, authError } = useUser()
  if (authLoading) return <main aria-live="polite">Checking your session...</main>
  if (authError) {
    return (
      <main role="alert">
        <p>{authError}</p>
        <button type="button" onClick={() => window.location.reload()}>Retry</button>
      </main>
    )
  }
  return isAuthenticated ? <Outlet /> : <Navigate to="/login" replace />
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<SignupPage />} />
      <Route element={<RequireAuth />}>
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/my-resumes" element={<MyResumesPage />} />
        <Route path="/create-resume" element={<CreateResumePage />} />
        <Route path="/resume-templates" element={<TemplatesPage />} />
        <Route path="/skill-gap-analysis" element={<SkillGapPage />} />
        <Route path="/learning-recommendations" element={<LearningPage />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/my-profile" element={<ProfilePage />} />
        <Route path="/settings" element={<SettingsPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
