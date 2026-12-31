import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { GoogleLogin } from '@react-oauth/google'
import Brand from '../components/Brand'
import ThemeToggle from '../components/ThemeToggle'
import { useUser } from '../context/useUser'

export default function LoginPage() {
  const navigate = useNavigate()
  const { loginAccount, loginWithGoogle, authError } = useUser()
  const [showPassword, setShowPassword] = useState(false)
  const [form, setForm] = useState({ email: '', password: '', remember: true })
  const [error, setError] = useState('')
  const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID

  async function handleSubmit(event) {
    event.preventDefault()
    if (!/^\S+@\S+\.\S+$/.test(form.email) || form.password.length < 8) {
      setError('Please enter a valid email and a password of at least 8 characters.')
      return
    }
    try {
      const signedIn = await loginAccount(form.email, form.password, form.remember)
      if (!signedIn) {
        setError('Email or password is incorrect.')
        return
      }
      navigate('/dashboard')
    } catch (loginError) {
      setError(loginError.message)
    }
  }

  async function handleGoogleSuccess(response) {
    setError('')
    if (!response.credential) {
      setError('Google sign-in did not return an account credential. Please try again.')
      return
    }
    try {
      await loginWithGoogle(response.credential, form.remember)
      navigate('/dashboard')
    } catch (googleError) {
      setError(googleError.message)
    }
  }

  return (
    <div className="auth-page">
      <header className="auth-header"><Brand /><ThemeToggle /></header>
      <main className="auth-main">
        <section className="auth-card">
          <div className="auth-heading"><h1>Welcome back</h1><p>Sign in to access your resumes, ATS scores, and skill roadmaps.</p></div>
          {authError && <p className="form-error" role="alert">{authError}</p>}
          <form onSubmit={handleSubmit} noValidate>
            <label><span>Email address</span><div className="input-wrap"><i className="material-symbol">mail</i><input type="email" required placeholder="Enter Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div></label>
            <label><div className="label-row"><span>Password</span><a href="#forgot-password">Forgot password?</a></div><div className="input-wrap"><i className="material-symbol">lock</i><input type={showPassword ? 'text' : 'password'} required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /><button type="button" className="password-toggle" aria-label="Show password" onClick={() => setShowPassword((value) => !value)}><i className="material-symbol">{showPassword ? 'visibility_off' : 'visibility'}</i></button></div></label>
            <label className="checkbox-label"><input type="checkbox" checked={form.remember} onChange={(e) => setForm({ ...form, remember: e.target.checked })} /> Keep me signed in</label>
            {error && <p className="form-error" role="alert">{error}</p>}
            <button className="auth-submit" type="submit">Sign In</button>
            <div className="auth-divider"><span>or</span></div>
            {googleClientId ? (
              <div className="google-login-control">
                <GoogleLogin
                  onSuccess={handleGoogleSuccess}
                  onError={() => setError('Google sign-in was cancelled or could not be completed.')}
                  text="continue_with"
                  shape="rectangular"
                  size="large"
                  width="350"
                />
              </div>
            ) : (
              <>
                <button className="google-button" type="button" disabled aria-describedby="google-config-notice">
                  <span className="material-symbol">account_circle</span>Continue With Google
                </button>
                <p className="google-config-notice" id="google-config-notice">
                  Configure Google sign-in using the setup steps in the backend README.
                </p>
              </>
            )}
          </form>
          <p className="auth-switch">New to CareerCraft? <Link to="/signup">Create an account</Link></p>
        </section>
      </main>
      <footer className="auth-footer">© 2026 CareerCraft. Your account details are stored in the CareerCraft database.</footer>
    </div>
  )
}
