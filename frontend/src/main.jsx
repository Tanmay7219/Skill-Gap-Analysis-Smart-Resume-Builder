import { Component, StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { GoogleOAuthProvider } from '@react-oauth/google'
import { UserProvider } from './context/UserContext'
import './index.css'
import App from './App.jsx'

class AppErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { error: null }
  }

  static getDerivedStateFromError(error) {
    return { error }
  }

  componentDidCatch(error, info) {
    console.error('CareerCraft frontend failed to render:', error, info)
  }

  render() {
    if (this.state.error) {
      return (
        <main style={{ minHeight: '100vh', display: 'grid', placeContent: 'center', gap: '12px', padding: '24px', fontFamily: 'Inter, sans-serif', color: '#111827', background: '#f8fafc' }}>
          <h1 style={{ margin: 0 }}>CareerCraft could not load</h1>
          <p style={{ maxWidth: '640px', margin: 0 }}>The frontend encountered an error while starting. Reload the page. Error: {this.state.error.message || 'Unknown rendering error'}</p>
          <button type="button" onClick={() => window.location.reload()} style={{ width: 'fit-content', padding: '10px 16px', border: 0, borderRadius: '8px', color: '#fff', background: '#3730a3', cursor: 'pointer' }}>Reload website</button>
        </main>
      )
    }
    return this.props.children
  }
}

const routes = (
  <BrowserRouter basename={import.meta.env.BASE_URL}>
    <UserProvider>
      <App />
    </UserProvider>
  </BrowserRouter>
)
const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID
const application = googleClientId
  ? <GoogleOAuthProvider clientId={googleClientId}>{routes}</GoogleOAuthProvider>
  : routes

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AppErrorBoundary>{application}</AppErrorBoundary>
  </StrictMode>,
)
