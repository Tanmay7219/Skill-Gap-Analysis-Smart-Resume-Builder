import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import AppShell from '../components/AppShell'
import { useUser } from '../context/useUser'
import { api } from '../services/api'

export default function SettingsPage() {
  const navigate = useNavigate()
  const { changePassword, deleteAccount } = useUser()
  const [passwords, setPasswords] = useState({ current: '', next: '' })
  const [preferences, setPreferences] = useState({ weeklyDigest: true, atsScoreAlerts: true })
  const [passwordMessage, setPasswordMessage] = useState('')
  const [preferencesMessage, setPreferencesMessage] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    let cancelled = false
    api.getNotificationPreferences()
      .then((savedPreferences) => {
        if (!cancelled) setPreferences(savedPreferences)
      })
      .catch((loadError) => {
        if (!cancelled) setError(loadError.message)
      })
    return () => { cancelled = true }
  }, [])

  async function savePassword(event) {
    event.preventDefault()
    setError('')
    setPasswordMessage('')
    setSaving(true)
    try {
      await changePassword(passwords.current, passwords.next)
      setPasswords({ current: '', next: '' })
      setPasswordMessage('Password updated successfully.')
    } catch (saveError) {
      setError(saveError.message)
    } finally {
      setSaving(false)
    }
  }

  async function savePreferences() {
    setError('')
    setPreferencesMessage('')
    setSaving(true)
    try {
      setPreferences(await api.updateNotificationPreferences(preferences))
      setPreferencesMessage('Notification preferences saved.')
    } catch (saveError) {
      setError(saveError.message)
    } finally {
      setSaving(false)
    }
  }

  async function removeAccount() {
    if (!window.confirm('Permanently delete your account, resumes, and analysis history? This cannot be undone.')) return
    setError('')
    try {
      await deleteAccount()
      navigate('/signup')
    } catch (deleteError) {
      setError(deleteError.message)
    }
  }

  return (
    <AppShell title="Settings">
      {error && <p className="form-error" role="alert">{error}</p>}
      <form className="panel settings-panel" onSubmit={savePassword}>
        <h3>Security &amp; Password</h3>
        <div className="form-grid">
          <label>Current Password<input type="password" autoComplete="current-password" required value={passwords.current} onChange={(event) => setPasswords({ ...passwords, current: event.target.value })} placeholder="Enter current password" /></label>
          <label>New Password<input type="password" autoComplete="new-password" minLength={8} required value={passwords.next} onChange={(event) => setPasswords({ ...passwords, next: event.target.value })} placeholder="Minimum 8 characters" /></label>
        </div>
        {passwordMessage && <p role="status">{passwordMessage}</p>}
        <button className="primary-button settings-save" type="submit" disabled={saving}>Update Password</button>
      </form>
      <section className="panel settings-panel">
        <h3>Notification Preferences</h3>
        <label className="setting-row"><div><strong>Weekly Skill Gap Digest</strong><span>Receive progress updates on your target role learning path.</span></div><input type="checkbox" checked={preferences.weeklyDigest} onChange={(event) => setPreferences({ ...preferences, weeklyDigest: event.target.checked })} /></label>
        <label className="setting-row"><div><strong>ATS Score Alerts</strong><span>Notify when a resume draft drops below 80% ATS compatibility.</span></div><input type="checkbox" checked={preferences.atsScoreAlerts} onChange={(event) => setPreferences({ ...preferences, atsScoreAlerts: event.target.checked })} /></label>
        {preferencesMessage && <p role="status">{preferencesMessage}</p>}
        <button className="primary-button settings-save" type="button" disabled={saving} onClick={savePreferences}>Save Preferences</button>
      </section>
      <section className="delete-account">
        <div><h3>Delete Account</h3><p>Permanently remove your profile, resumes, and skill gap history.</p></div>
        <button type="button" onClick={removeAccount}>Delete Account</button>
      </section>
    </AppShell>
  )
}
