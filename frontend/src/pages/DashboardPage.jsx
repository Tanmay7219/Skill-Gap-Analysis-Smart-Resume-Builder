import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import AppShell from '../components/AppShell'
import { useUser } from '../context/useUser'
import { api } from '../services/api'

export default function DashboardPage() {
  const { user, resumes } = useUser()
  const [latestAnalysis, setLatestAnalysis] = useState(null)
  const [analysisCount, setAnalysisCount] = useState(0)
  const [recommendations, setRecommendations] = useState([])
  const [dataError, setDataError] = useState('')

  useEffect(() => {
    let cancelled = false
    Promise.all([api.getSkillHistory(), api.getSkillRecommendations()])
      .then(([history, result]) => {
        if (cancelled) return
        setLatestAnalysis(history[0] || null)
        setAnalysisCount(history.length)
        setRecommendations(result.recommendations || [])
      })
      .catch((error) => { if (!cancelled) setDataError(error.message) })
    return () => { cancelled = true }
  }, [])

  const profileFields = [user.name, user.email, user.university, user.degree, user.headline, user.country]
  const profileCompletion = Math.round((profileFields.filter(Boolean).length / profileFields.length) * 100)
  const latestScore = latestAnalysis ? `${latestAnalysis.matchPercentage}%` : '—'

  return (
    <AppShell title="Dashboard">
      <div className="page-heading"><div><h2>Welcome back, {user.name.split(' ')[0]}</h2><p>Your target role is {user.headline}. Here is your current career readiness snapshot.</p></div><div className="heading-actions"><Link className="secondary-button" to="/skill-gap-analysis"><span className="material-symbol">analytics</span>Analyze Skills</Link><Link className="primary-button" to="/create-resume"><span className="material-symbol">add</span>Create Resume</Link></div></div>
      <div className="stat-grid">
        {[
          ['Profile Completion', `${profileCompletion}%`, 'person'],
          ['Total Resumes', String(resumes.length), 'description'],
          ['Latest Skill Match', latestScore, 'verified'],
          ['Analyses Completed', String(analysisCount), 'target'],
        ].map(([title,value,icon]) => <article className="stat-card" key={title}><div><span>{title}</span><i className="material-symbol">{icon}</i></div><strong>{value}</strong>{title==='Profile Completion'&&<div className="small-progress"><i style={{ width: `${profileCompletion}%` }} /></div>}</article>)}
      </div>
      <div className="dashboard-grid">
        <section className="panel career-chart"><h3>Career Progress</h3>{dataError ? <p role="alert">{dataError}</p> : latestAnalysis ? <><p>Latest analysis for {latestAnalysis.jobTitle || latestAnalysis.targetRole}: {latestAnalysis.matchPercentage}% skill match.</p><Link className="secondary-button" to="/skill-gap-analysis">View analysis</Link></> : <><p>Progress will appear after you analyze one of your resumes.</p><Link className="secondary-button" to="/skill-gap-analysis">Analyze a resume</Link></>}</section>
        <section className="panel"><div className="panel-heading"><h3>Recommended Skills</h3><Link to="/learning-recommendations">View Path</Link></div>{recommendations.length ? <ul>{recommendations.slice(0, 4).map((item) => <li key={item}>{item}</li>)}</ul> : <p>Personalized recommendations will appear after you analyze a resume for your target role.</p>}</section>
      </div>
    </AppShell>
  )
}
