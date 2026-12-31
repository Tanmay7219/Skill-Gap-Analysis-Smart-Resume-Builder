import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { GoogleOAuthProvider } from '@react-oauth/google'
import { UserProvider } from './context/UserContext'
import './index.css'
import App from './App.jsx'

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
  <StrictMode>{application}</StrictMode>,
)
