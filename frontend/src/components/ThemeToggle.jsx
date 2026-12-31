import { useEffect, useState } from 'react'

function readSavedTheme() {
  try {
    return window.localStorage.getItem('careercraft-theme') === 'dark'
  } catch {
    return false
  }
}

export default function ThemeToggle() {
  const [dark, setDark] = useState(readSavedTheme)

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
    try {
      window.localStorage.setItem('careercraft-theme', dark ? 'dark' : 'light')
    } catch {
      // Theme switching still works for this visit if browser storage is disabled.
    }
  }, [dark])

  return (
    <button
      className="theme-toggle"
      type="button"
      aria-label="Toggle dark mode"
      onClick={() => setDark((value) => !value)}
    >
      <span className="material-symbol" aria-hidden="true">{dark ? 'light_mode' : 'dark_mode'}</span>
    </button>
  )
}
