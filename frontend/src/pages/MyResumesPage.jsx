import { Link } from 'react-router-dom'
import { useState } from 'react'
import AppShell from '../components/AppShell'
import { useUser } from '../context/useUser'

export default function MyResumesPage() {
  const { resumes, saveResume, deleteResume } = useUser()
  const [error, setError] = useState('')

  async function duplicateResume(resume) {
    setError('')
    try {
      await saveResume({ ...resume, id: undefined, title: `${resume.title || 'Untitled Resume'} (Copy)` })
    } catch (saveError) {
      setError(saveError.message)
    }
  }

  async function removeResume(resumeId) {
    setError('')
    try {
      await deleteResume(resumeId)
    } catch (deleteError) {
      setError(deleteError.message)
    }
  }

  return (
    <AppShell title="My Resumes">
      <div className="page-heading">
        <div>
          <h2>Saved Resumes ({resumes.length})</h2>
          <p>Your saved drafts are private to your account.</p>
        </div>
        <Link className="primary-button" to="/create-resume">
          <span className="material-symbol">add</span>Create Resume
        </Link>
      </div>
      {error && <p className="form-error" role="alert">{error}</p>}
      {resumes.length === 0 ? (
        <section className="panel">
          <h3>No saved resumes yet</h3>
          <p>Create a resume draft to see it here. Only this account’s saved drafts are displayed.</p>
          <Link className="primary-button" to="/create-resume">Create your first resume</Link>
        </section>
      ) : (
        <div className="resume-grid">
          {resumes.map((resume) => (
            <article className="resume-card" key={resume.id}>
              <div className="resume-card-title">
                <div>
                  <h3>{resume.title || 'Untitled Resume'}</h3>
                  <p>{resume.template} Template · Updated {new Date(resume.updatedAt).toLocaleDateString()}</p>
                </div>
                <b className="blue">Draft</b>
              </div>
              <p>{resume.summary || `Resume draft for ${resume.name || 'your profile'}.`}</p>
              <div className="resume-actions">
                <Link to={`/create-resume?resume=${encodeURIComponent(resume.id)}`} className="secondary-button">
                  <span className="material-symbol">edit</span>Edit
                </Link>
                <button
                  className="secondary-button"
                  type="button"
                  onClick={() => duplicateResume(resume)}
                >
                  <span className="material-symbol">content_copy</span>Duplicate
                </button>
                <button
                  className="icon-danger"
                  type="button"
                  aria-label={`Delete ${resume.title || 'untitled'} resume`}
                  onClick={() => removeResume(resume.id)}
                >
                  <span className="material-symbol">delete</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </AppShell>
  )
}
