import { useEffect, useRef, useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import Brand from './Brand'
import ThemeToggle from './ThemeToggle'
import { useUser } from '../context/useUser'

const links = [
  ['dashboard', 'grid_view', 'Dashboard'],
  ['my-resumes', 'folder_open', 'My Resumes'],
  ['create-resume', 'note_add', 'Create Resume'],
  ['resume-templates', 'grid_view', 'Resume Templates'],
  ['skill-gap-analysis', 'analytics', 'Skill Gap Analysis'],
  ['learning-recommendations', 'school', 'Learning Recommendations'],
  ['profile', 'person', 'My Profile'],
  ['settings', 'settings', 'Settings'],
]

export default function AppShell({ title, children }) {
  const navigate = useNavigate()
  const { user, logout } = useUser()
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const notificationRef = useRef(null)
  const notificationButtonRef = useRef(null)
  const initials = user.name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join('').toUpperCase()
  const degree = user.degree || 'Add education in Profile'

  async function handleLogout() {
    await logout()
    navigate('/login')
  }

  useEffect(() => {
    if (!notificationsOpen) return undefined

    function handlePointerDown(event) {
      if (!notificationRef.current?.contains(event.target)) setNotificationsOpen(false)
    }

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        setNotificationsOpen(false)
        notificationButtonRef.current?.focus()
      }
    }

    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [notificationsOpen])

  return (
    <div className="app-shell">
      <aside className="app-sidebar">
        <div className="sidebar-brand"><Brand to="/dashboard" /></div>
        <nav className="sidebar-nav" aria-label="Application navigation">
          {links.map(([path, icon, label]) => (
            <NavLink key={path} to={`/${path}`} className={({ isActive }) => isActive ? 'active' : ''}>
              <span className="material-symbol">{icon}</span><span>{label}</span>
            </NavLink>
          ))}
        </nav>
        <button className="logout-button" onClick={handleLogout} type="button">
          <span className="material-symbol">logout</span>Logout
        </button>
      </aside>
      <div className="app-main">
        <header className="app-header">
          <h1>{title}</h1>
          <div className="app-header-actions">
            <ThemeToggle />
            <div className="notification-control" ref={notificationRef}>
              <button
                ref={notificationButtonRef}
                className="icon-button"
                type="button"
                aria-label="Notifications"
                aria-expanded={notificationsOpen}
                aria-controls="notification-popover"
                onClick={() => setNotificationsOpen((open) => !open)}
              >
                <span className="material-symbol">notifications</span>
              </button>
              {notificationsOpen && (
                <section className="notification-popover" id="notification-popover" aria-label="Notifications">
                  <div className="notification-popover-heading">
                    <h2>Notifications</h2>
                    <button
                      className="notification-close"
                      type="button"
                      aria-label="Close notifications"
                      onClick={() => {
                        setNotificationsOpen(false)
                        notificationButtonRef.current?.focus()
                      }}
                    >
                      <span className="material-symbol">close</span>
                    </button>
                  </div>
                  <div className="notification-empty-state">
                    <span className="material-symbol">notifications_none</span>
                    <strong>You&apos;re all caught up</strong>
                    <p>New updates will appear here.</p>
                  </div>
                </section>
              )}
            </div>
            <button className="user-chip" type="button" aria-label="Open my profile" onClick={() => navigate('/profile')}>
              <b>{initials}</b><span><strong>{user.name}</strong><small>{degree}</small></span>
            </button>
          </div>
        </header>
        <main className="app-content">{children}</main>
      </div>
    </div>
  )
}
