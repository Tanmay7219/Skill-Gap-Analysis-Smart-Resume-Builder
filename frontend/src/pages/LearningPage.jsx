import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import AppShell from '../components/AppShell'
import { useUser } from '../context/useUser'
import { api } from '../services/api'

export default function LearningPage() {
  const { user } = useUser()
  const [recommendations, setRecommendations] = useState([])
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false
    api.getSkillRecommendations()
      .then((result) => { if (!cancelled) setRecommendations(result.recommendations || []) })
      .catch((loadError) => { if (!cancelled) setError(loadError.message) })
    return () => { cancelled = true }
  }, [])

  return (
    <AppShell title="Learning Recommendations">
      <section className="learning-header">
        <div>
          <h2>Learning plan for {user.headline}</h2>
          <p>Your recommendations will be based on your own resume analysis.</p>
        </div>
      </section>
      <section className="panel">
        {error ? <p role="alert">{error}</p> : recommendations.length ? <>
          <h3>Recommended next steps</h3>
          <ul>{recommendations.map((item) => <li key={item}>{item}</li>)}</ul>
          <Link className="secondary-button" to="/skill-gap-analysis">Review analysis history</Link>
        </> : <>
          <h3>No recommendations yet</h3>
          <p>Save one of your resumes, then run a skill gap analysis to see learning suggestions for your target role.</p>
          <Link className="primary-button" to="/skill-gap-analysis">Analyze your skills</Link>
        </>}
      </section>
    </AppShell>
  )
}
