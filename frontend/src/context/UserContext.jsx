import { useEffect, useState } from 'react'
import { UserContext } from './UserContextValue'
import { api, clearToken, readToken, saveToken } from '../services/api'

export function UserProvider({ children }) {
  const [account, setAccount] = useState(null)
  const [authLoading, setAuthLoading] = useState(() => Boolean(readToken()))
  const [authError, setAuthError] = useState('')
  const user = account?.user ?? null
  const resumes = account?.resumes ?? []
  const isAuthenticated = Boolean(user)

  useEffect(() => {
    const token = readToken()
    if (!token) return undefined

    let cancelled = false
    Promise.all([
      api.getProfile(),
      api.getResumes(),
    ])
      .then(([{ user: restoredUser }, { resumes: restoredResumes }]) => {
        if (!cancelled) setAccount({ user: restoredUser, resumes: restoredResumes })
      })
      .catch((error) => {
        if (cancelled) return
        if (error.status === 401) {
          clearToken()
          setAccount(null)
        } else {
          setAuthError(`Could not restore your account from the server. ${error.message}`)
        }
      })
      .finally(() => {
        if (!cancelled) setAuthLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [])

  async function updateUser(values) {
    if (!account) throw new Error('Sign in before updating your profile.')
    const { user: updatedUser } = await api.updateProfile(values)
    setAccount((current) => ({ ...current, user: updatedUser }))
  }

  async function registerAccount(profile, password) {
    const { token, user: newUser } = await api.signUp(profile, password)
    saveToken(token)
    setAccount({ user: newUser, resumes: [] })
    setAuthError('')
  }

  async function loginAccount(email, password, remember) {
    try {
      const { token, user: signedInUser } = await api.signIn(email, password, remember)
      saveToken(token, remember)
      const { resumes: signedInResumes } = await api.getResumes()
      setAccount({ user: signedInUser, resumes: signedInResumes })
      setAuthError('')
      return true
    } catch (error) {
      clearToken()
      if (error.status === 401) return false
      throw error
    }
  }

  async function loginWithGoogle(credential, remember) {
    const { token, user: signedInUser } = await api.googleSignIn(credential, remember)
    saveToken(token, remember)
    try {
      const { resumes: signedInResumes } = await api.getResumes()
      setAccount({ user: signedInUser, resumes: signedInResumes })
      setAuthError('')
    } catch (error) {
      clearToken()
      throw error
    }
  }

  async function logout() {
    try {
      await api.logout()
      setAuthError('')
    } catch (error) {
      setAuthError(`Signed out on this device, but the server could not revoke the session: ${error.message}`)
    } finally {
      clearToken()
      setAccount(null)
    }
  }

  async function changePassword(currentPassword, newPassword) {
    await api.changePassword(currentPassword, newPassword)
  }

  async function deleteAccount() {
    await api.deleteAccount()
    clearToken()
    setAccount(null)
    setAuthError('')
  }

  async function saveResume(values) {
    if (!account) throw new Error('Sign in before saving a resume.')
    const { resume } = await api.saveResume(values)
    setAccount((current) => ({
      ...current,
      resumes: [resume, ...current.resumes.filter((item) => item.id !== resume.id)],
    }))
    return resume
  }

  async function deleteResume(resumeId) {
    if (!account) throw new Error('Sign in before changing your resumes.')
    await api.deleteResume(resumeId)
    setAccount((current) => ({
      ...current,
      resumes: current.resumes.filter((resume) => resume.id !== resumeId),
    }))
  }

  return (
    <UserContext.Provider value={{
      user,
      resumes,
      isAuthenticated,
      authLoading,
      authError,
      updateUser,
      registerAccount,
      loginAccount,
      loginWithGoogle,
      logout,
      changePassword,
      deleteAccount,
      saveResume,
      deleteResume,
    }}>
      {children}
    </UserContext.Provider>
  )
}
