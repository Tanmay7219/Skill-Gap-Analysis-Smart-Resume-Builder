import { lazy, Suspense, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Brand from '../components/Brand'
import ThemeToggle from '../components/ThemeToggle'
import { useUser } from '../context/useUser'
import { formatLocation } from '../utils/formatLocation'

const LocationFields = lazy(() => import('../components/LocationFields'))

export default function SignupPage() {
  const navigate = useNavigate()
  const { registerAccount } = useUser()
  const [form, setForm] = useState({ name: '', email: '', country: '', state: '', city: '', password: '', confirm: '', terms: true })
  const [visible, setVisible] = useState({ password: false, confirm: false })
  const [error, setError] = useState('')

  async function handleSubmit(event) {
    event.preventDefault()
    if (!form.name.trim() || !/^\S+@\S+\.\S+$/.test(form.email) || form.password.length < 8) {
      setError('Please complete all fields with a valid email and an 8-character password.')
      return
    }
    if (form.password !== form.confirm) {
      setError('Passwords do not match.')
      return
    }
    if (!form.terms) {
      setError('Please accept the Terms of Service and Privacy Policy.')
      return
    }
    try {
      await registerAccount({
        name: form.name.trim(),
        email: form.email.trim(),
        country: form.country || 'United States',
        state: form.state,
        city: form.city,
        location: formatLocation({ ...form, country: form.country || 'United States' }),
      }, form.password)
      navigate('/dashboard')
    } catch (registrationError) {
      setError(registrationError.message)
    }
  }

  return (
    <div className="auth-page">
      <header className="auth-header"><Brand /><ThemeToggle /></header>
      <main className="auth-main">
        <section className="auth-card signup-card">
          <div className="auth-heading"><h1>Create your account</h1><p>Start building ATS-ready resumes and tracking your skill match.</p></div>
          <form onSubmit={handleSubmit} noValidate>
            <label><span>Full name</span><div className="input-wrap plain-input"><input type="text" required placeholder="Enter Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div></label>
            <label><span>Email address</span><div className="input-wrap"><i className="material-symbol">mail</i><input type="email" required placeholder="Enter Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div></label>
            <Suspense fallback={<p className="location-loading">Loading location options...</p>}>
              <LocationFields
                compact
                country={form.country}
                state={form.state}
                city={form.city}
                onChange={(values) => setForm((current) => ({ ...current, ...values }))}
              />
            </Suspense>
            <label><span>Password</span><div className="input-wrap"><i className="material-symbol">lock</i><input type={visible.password ? 'text' : 'password'} required placeholder="Minimum 8 characters" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /><button type="button" className="password-toggle" onClick={() => setVisible({ ...visible, password: !visible.password })}><i className="material-symbol">{visible.password ? 'visibility_off' : 'visibility'}</i></button></div></label>
            <label><span>Confirm password</span><div className="input-wrap"><i className="material-symbol">lock_reset</i><input type={visible.confirm ? 'text' : 'password'} required placeholder="Re-enter your password" value={form.confirm} onChange={(e) => setForm({ ...form, confirm: e.target.value })} /><button type="button" className="password-toggle" onClick={() => setVisible({ ...visible, confirm: !visible.confirm })}><i className="material-symbol">{visible.confirm ? 'visibility_off' : 'visibility'}</i></button></div></label>
            <label className="checkbox-label terms"><input type="checkbox" checked={form.terms} onChange={(e) => setForm({ ...form, terms: e.target.checked })} /> I agree to the CareerCraft Terms of Service and Privacy Policy.</label>
            {error && <p className="form-error" role="alert">{error}</p>}
            <button className="auth-submit" type="submit">Create Account</button>
          </form>
          <p className="auth-switch">Already have an account? <Link to="/login">Sign in</Link></p>
        </section>
      </main>
      <footer className="auth-footer">© 2026 CareerCraft. Your account details are stored in the CareerCraft database.</footer>
    </div>
  )
}
