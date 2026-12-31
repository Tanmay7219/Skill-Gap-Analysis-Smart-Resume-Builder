import { useEffect, useState } from 'react'
import AppShell from '../components/AppShell'
import { useUser } from '../context/useUser'
import { targetRoles } from '../data/formOptions'
import { api } from '../services/api'
import { extractResumeText } from '../utils/extractResumeText'

const analysisOptions = [
  ['ats_score', 'ATS readiness score'],
  ['keyword_match', 'Job-description keyword matching'],
  ['skill_gaps', 'Matched and missing skills'],
  ['format_checks', 'Completeness and formatting checks'],
  ['suggestions', 'Resume improvement suggestions'],
]

function AnalysisTags({ values, missing = false }) {
  if (values.length === 0) return <p>{missing ? 'No missing items detected.' : 'No matches detected yet.'}</p>
  return (
    <div className="analysis-tags">
      {values.map((value) => <span className={missing ? 'missing' : ''} key={value}>{value}</span>)}
    </div>
  )
}

export default function SkillGapPage() {
  const { user, resumes } = useUser()
  const [role, setRole] = useState(user.headline)
  const [resumeId, setResumeId] = useState(resumes[0]?.id || '')
  const [source, setSource] = useState(() => resumes.length === 0 ? 'upload' : 'saved')
  const [jobDescription, setJobDescription] = useState('')
  const [selectedOptions, setSelectedOptions] = useState(analysisOptions.map(([id]) => id))
  const [uploadName, setUploadName] = useState('')
  const [uploadedText, setUploadedText] = useState('')
  const [extracting, setExtracting] = useState(false)
  const [analyzing, setAnalyzing] = useState(false)
  const [analysis, setAnalysis] = useState(null)
  const [error, setError] = useState('')
  const [history, setHistory] = useState([])
  const [historyError, setHistoryError] = useState('')

  useEffect(() => {
    let cancelled = false
    api.getSkillHistory()
      .then((items) => { if (!cancelled) setHistory(items) })
      .catch((historyLoadError) => { if (!cancelled) setHistoryError(historyLoadError.message) })
    return () => { cancelled = true }
  }, [])

  function resetAnalysis() {
    setAnalysis(null)
    setError('')
  }

  async function handleFileChange(event) {
    const file = event.target.files?.[0]
    setUploadName(file?.name || '')
    setUploadedText('')
    resetAnalysis()
    if (!file) return

    setExtracting(true)
    try {
      setUploadedText(await extractResumeText(file))
    } catch (fileError) {
      setError(fileError.message)
      setUploadName('')
      event.target.value = ''
    } finally {
      setExtracting(false)
    }
  }

  function toggleAnalysisOption(option) {
    setSelectedOptions((current) => current.includes(option)
      ? current.filter((item) => item !== option)
      : [...current, option])
    resetAnalysis()
  }

  async function handleAnalyze() {
    resetAnalysis()
    if (!jobDescription.trim()) {
      setError('Paste a job description to analyze the resume against.')
      return
    }
    if (selectedOptions.length === 0) {
      setError('Select at least one analysis option.')
      return
    }

    let resumeText = uploadedText
    if (source === 'saved') {
      const resume = resumes.find((item) => item.id === resumeId)
      if (!resume) {
        setError('Choose one of your saved resume drafts.')
        return
      }
      resumeText = [
        resume.name && `Name: ${resume.name}`,
        resume.email && `Email: ${resume.email}`,
        resume.location && `Location: ${resume.location}`,
        resume.headline && `Target role: ${resume.headline}`,
        resume.summary && `Professional Summary:\n${resume.summary}`,
        resume.skills && `Skills:\n${resume.skills}`,
        resume.education && `Education:\n${resume.education}`,
        resume.experience && `Experience and Projects:\n${resume.experience}`,
      ].filter(Boolean).join('\n\n')
    }
    if (!resumeText.trim()) {
      setError(source === 'upload' ? 'Select a readable PDF or DOCX resume first.' : 'This saved draft has no content to analyze yet.')
      return
    }

    setAnalyzing(true)
    try {
      const result = await api.analyzeSkills({
        ...(source === 'saved' ? { resumeId } : { resumeText }),
        targetRole: role,
        jobTitle: role,
        jobDescription,
      })
      setAnalysis(result)
      setHistory((current) => [result, ...current.filter((item) => item.id !== result.id)])
    } catch (analysisError) {
      setError(analysisError.message)
    } finally {
      setAnalyzing(false)
    }
  }

  return (
    <AppShell title="Resume Analyzer">
      <div className="skill-gap-grid">
        <section className="panel">
          <h3>Resume Analyzer</h3>
          <p>Choose your resume, target role, and job description. Your analysis is saved privately to your account.</p>
          <label className="stack-label">Target Job Title
            <select value={role} onChange={(event) => { setRole(event.target.value); resetAnalysis() }}>
              {[...new Set([user.headline, ...targetRoles])].map((option) => <option key={option}>{option}</option>)}
            </select>
          </label>
          <fieldset className="analysis-source">
            <legend>Resume source</legend>
            <label><input type="radio" name="resume-source" value="saved" checked={source === 'saved'} onChange={() => { setSource('saved'); resetAnalysis() }} /> My saved drafts</label>
            <label><input type="radio" name="resume-source" value="upload" checked={source === 'upload'} onChange={() => { setSource('upload'); resetAnalysis() }} /> Upload PDF/DOC/DOCX</label>
          </fieldset>
          {source === 'saved' ? (
            <label className="stack-label">Select Resume
              <select value={resumeId} onChange={(event) => { setResumeId(event.target.value); resetAnalysis() }} disabled={resumes.length === 0}>
                <option value="">Select one of your saved resumes</option>
                {resumes.map((resume) => <option key={resume.id} value={resume.id}>{resume.title || 'Untitled Resume'}</option>)}
              </select>
            </label>
          ) : (
            <label className="stack-label">Resume file
              <input
                className="analysis-file-input"
                type="file"
                accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                onChange={handleFileChange}
              />
              <small>PDF, DOC, or DOCX, up to 10 MB. Scanned PDFs are not supported.</small>
              {uploadName && <small>{extracting ? 'Reading file…' : `Ready to analyze: ${uploadName}`}</small>}
            </label>
          )}
          <label className="stack-label">Job Description
            <textarea value={jobDescription} onChange={(event) => { setJobDescription(event.target.value); resetAnalysis() }} placeholder={`Paste the job description for your ${role} application.`} />
          </label>
          <fieldset className="analysis-option-list">
            <legend>Analysis options</legend>
            {analysisOptions.map(([id, label]) => (
              <label key={id}>
                <input type="checkbox" checked={selectedOptions.includes(id)} onChange={() => toggleAnalysisOption(id)} />
                {label}
              </label>
            ))}
          </fieldset>
          {error && <p className="analysis-error" role="alert">{error}</p>}
          <button
            className="primary-button full-button"
            type="button"
            onClick={handleAnalyze}
            disabled={extracting || (source === 'upload' && !uploadedText)}
          >
            <span className="material-symbol">analytics</span>{extracting ? 'Reading Resume…' : analyzing ? 'Analyzing…' : 'Analyze Resume'}
          </button>
          <small className="analysis-privacy-note">PDF and DOCX files are read in your browser. Legacy DOC files are securely sent to the server for text extraction; extracted text is used to analyze your resume.</small>
        </section>
        <div className="skill-gap-right">
          <section className="panel">
            <h3>Recent Analyses</h3>
            {historyError && <p className="analysis-error" role="alert">{historyError}</p>}
            {history.length === 0
              ? <p>Your saved analysis history will appear here.</p>
              : <div className="analysis-tags">{history.slice(0, 5).map((item) => (
                <button
                  className="secondary-button"
                  type="button"
                  key={item.id}
                  onClick={() => { setAnalysis(item); setRole(item.targetRole || item.jobTitle); setError('') }}
                >
                  {item.jobTitle || item.targetRole} · {item.matchPercentage}% · {new Date(item.createdAt).toLocaleDateString()}
                </button>
              ))}</div>}
          </section>
          {!analysis ? (
            <section className="panel">
              <h3>Analysis Results</h3>
              <p>Choose one or more analysis options and run an analysis to see results for your resume.</p>
            </section>
          ) : (
            <>
              {selectedOptions.includes('ats_score') && (
                <section className="panel">
                  <h3>Skill Match Score</h3>
                  <strong className="analysis-score">{analysis.score}%</strong>
                  <div className="large-progress"><i style={{ width: `${analysis.score}%` }} /></div>
                  <p>Percentage of catalog skills found in both this job description and your resume. This is a rule-based estimate, not an ATS guarantee.</p>
                </section>
              )}
              {selectedOptions.includes('keyword_match') && (
                <section className="panel">
                  <h3>Keyword Match</h3>
                  <p>{analysis.matchedKeywords.length} of {analysis.keywords.length} relevant terms found</p>
                  <h4>Matched terms</h4><AnalysisTags values={analysis.matchedKeywords} />
                  <h4>Terms to consider</h4><AnalysisTags values={analysis.missingKeywords} missing />
                </section>
              )}
              {selectedOptions.includes('skill_gaps') && (
                <section className="panel">
                  <h3>Matched and Missing Skills</h3>
                  <p>{analysis.matchedSkills.length} of {analysis.requiredSkills.length} detected skills found</p>
                  <h4>Matched</h4><AnalysisTags values={analysis.matchedSkills} />
                  <h4>Missing</h4><AnalysisTags values={analysis.missingSkills} missing />
                </section>
              )}
              {selectedOptions.includes('format_checks') && (
                <section className="panel">
                  <h3>Completeness Checks</h3>
                  <ul className="analysis-check-list">
                    {analysis.formatChecks.map((check) => (
                      <li key={check.label} className={check.passed ? 'passed' : 'needs-attention'}>
                        <span className="material-symbol">{check.passed ? 'check_circle' : 'error'}</span>{check.label}
                      </li>
                    ))}
                  </ul>
                </section>
              )}
              {selectedOptions.includes('suggestions') && (
                <section className="panel">
                  <h3>Improvement Suggestions</h3>
                  <ul>{analysis.suggestions.map((suggestion) => <li key={suggestion}>{suggestion}</li>)}</ul>
                </section>
              )}
            </>
          )}
        </div>
      </div>
    </AppShell>
  )
}
