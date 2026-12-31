import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import AppShell from '../components/AppShell'
import { useUser } from '../context/useUser'
import { resumeTemplates, targetRoles } from '../data/formOptions'

export default function CreateResumePage() {
  const { user, resumes, saveResume } = useUser()
  const [searchParams] = useSearchParams()
  const existingResume = resumes.find((resume) => resume.id === searchParams.get('resume'))
  const [draftId, setDraftId] = useState(existingResume?.id || null)
  const [template, setTemplate] = useState(existingResume?.template || searchParams.get('template') || 'Technical')
  const [headline, setHeadline] = useState(existingResume?.headline || user.headline)
  const [fields, setFields] = useState({
    name: existingResume?.name || user.name,
    email: existingResume?.email || user.email,
    location: existingResume?.location || user.location,
    summary: existingResume?.summary || '',
    skills: existingResume?.skills || '',
    education: existingResume?.education || '',
    experience: existingResume?.experience || '',
  })
  const [saved, setSaved] = useState(false)
  const [saveError, setSaveError] = useState('')
  const [saving, setSaving] = useState(false)

  function updateField(field, value) {
    setFields((current) => ({ ...current, [field]: value }))
    setSaved(false)
  }

  async function handleSaveDraft() {
    setSaving(true)
    setSaveError('')
    try {
      const resume = await saveResume({
        id: draftId,
        title: headline,
        headline,
        template,
        ...fields,
      })
      setDraftId(resume.id)
      setSaved(true)
    } catch (error) {
      setSaveError(error.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <AppShell title="Smart Resume Builder">
      <div className="builder-toolbar">
        <nav>{['1. Personal Info','2. Education','3. Experience','4. Skills','5. Projects','6. Certifications','7. Achievements','8. Preview'].map((x,i)=><button className={i===0?'active':''} key={x}>{x}</button>)}</nav>
        <div><button className="secondary-button" type="button" onClick={handleSaveDraft} disabled={saving}><span className="material-symbol">save</span>{saving ? 'Saving...' : 'Save Draft'}</button><button className="primary-button" type="button"><span className="material-symbol">download</span>Download PDF</button></div>
      </div>
      {saved && <p role="status">Draft saved to this account.</p>}
      {saveError && <p className="form-error" role="alert">{saveError}</p>}
      <div className="builder-grid">
        <section>
          <article className="panel">
            <div className="panel-heading">
              <h3>1. Personal Information</h3>
              <label className="template-select-label">Resume Template
                <select value={template} onChange={(event) => setTemplate(event.target.value)}>
                  {resumeTemplates.map((option) => <option key={option}>{option}</option>)}
                </select>
              </label>
            </div>
            <div className="form-grid">
              <label>Full Name<input value={fields.name} onChange={(event) => updateField('name', event.target.value)}/></label>
              <label>Target Headline
                <select value={headline} onChange={(event) => { setHeadline(event.target.value); setSaved(false) }}>
                  {[...new Set([user.headline, ...targetRoles])].map((option) => <option key={option}>{option}</option>)}
                </select>
              </label>
              <label>Email<input type="email" value={fields.email} onChange={(event) => updateField('email', event.target.value)} placeholder="Enter Email"/></label>
              <label>Location<input value={fields.location} onChange={(event) => updateField('location', event.target.value)}/></label>
              <label className="span-two">Professional Summary<textarea value={fields.summary} onChange={(event) => updateField('summary', event.target.value)} placeholder="Write a summary about your experience and goals."/></label>
            </div>
          </article>
          <article className="panel">
            <h3>Resume Details</h3>
            <div className="form-grid">
              <label className="span-two">Technical Skills<textarea value={fields.skills} onChange={(event) => updateField('skills', event.target.value)} placeholder="List skills relevant to your target role."/></label>
              <label className="span-two">Education<textarea value={fields.education} onChange={(event) => updateField('education', event.target.value)} placeholder="Add your education and certifications."/></label>
              <label className="span-two">Experience &amp; Projects<textarea value={fields.experience} onChange={(event) => updateField('experience', event.target.value)} placeholder="Describe your experience and projects."/></label>
            </div>
          </article>
          <article className="panel"><h3>Section Order</h3><div className="section-order">{['Work Experience','Technical Skills','Projects & Education'].map(x=><button type="button" key={x}>⠿ {x}<b>Active</b></button>)}</div></article>
        </section>
        <aside className="resume-preview panel">
          <div className="preview-head"><span>LIVE ATS PREVIEW · {template.toUpperCase()}</span><b>Not analyzed</b></div>
          <h2>{fields.name}</h2><p className="preview-contact">{headline}{fields.location && ` · ${fields.location}`} · {fields.email}</p>
          <h4>SUMMARY</h4><p>{fields.summary || 'Your professional summary will appear here.'}</p>
          <h4>TECHNICAL SKILLS</h4><p>{fields.skills || 'Add your skills in the resume builder.'}</p>
          <h4>EDUCATION</h4><p>{fields.education || 'Add your education and certifications.'}</p>
          <h4>EXPERIENCE &amp; PROJECTS</h4><p>{fields.experience || 'Add your experience and projects.'}</p>
        </aside>
      </div>
    </AppShell>
  )
}
