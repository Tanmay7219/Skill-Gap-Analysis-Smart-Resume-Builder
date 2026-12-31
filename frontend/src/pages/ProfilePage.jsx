import { lazy, Suspense, useState } from 'react'
import AppShell from '../components/AppShell'
import { useUser } from '../context/useUser'
import { getDegrees, getUniversities, targetRoles, technicalSkillOptions } from '../data/formOptions'
import { formatLocation } from '../utils/formatLocation'

const LocationFields = lazy(() => import('../components/LocationFields'))

function SelectOptions({ options, value }) {
  const optionsWithValue = options.includes(value) || !value ? options : [value, ...options]
  return optionsWithValue.map((option) => <option key={option} value={option}>{option}</option>)
}

export default function ProfilePage() {
  const { user, updateUser } = useUser()
  const [form, setForm] = useState({
    name: user.name,
    email: user.email,
    city: user.city || '',
    state: user.state || '',
    university: user.university,
    degree: (user.degree || '').replace(/\s*\(\d{4}\)$/, ''),
    country: user.country,
    headline: user.headline,
    skills: user.skills || [],
  })
  const [newSkill, setNewSkill] = useState('')
  const [saved, setSaved] = useState(false)
  const [saveError, setSaveError] = useState('')
  const initials = form.name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join('').toUpperCase()
  const universityOptions = getUniversities(form.country)
  const degreeOptions = getDegrees(form.country, form.university)

  function updateField(field, value) {
    setForm((current) => ({ ...current, [field]: value }))
    setSaved(false)
  }

  function updateLocation(values) {
    setForm((current) => {
      if (values.country && values.country !== current.country) {
        return {
          ...current,
          ...values,
          university: '',
          degree: '',
        }
      }
      return { ...current, ...values }
    })
    setSaved(false)
  }

  function changeUniversity(university) {
    const nextDegrees = getDegrees(form.country, university)
    setForm((current) => ({ ...current, university, degree: nextDegrees[0] }))
    setSaved(false)
  }

  async function saveProfile() {
    setSaveError('')
    try {
      await updateUser({
        name: form.name.trim(),
        email: form.email.trim(),
        city: form.city,
        state: form.state,
        location: formatLocation(form),
        university: form.university,
        degree: form.degree,
        country: form.country,
        headline: form.headline,
        skills: form.skills,
      })
      setSaved(true)
    } catch (error) {
      setSaveError(error.message)
    }
  }

  function addSkill(event) {
    event.preventDefault()
    const skill = newSkill.trim()
    if (!skill || form.skills.some((existing) => existing.toLowerCase() === skill.toLowerCase())) return
    updateField('skills', [...form.skills, skill])
    setNewSkill('')
  }

  function removeSkill(skillToRemove) {
    updateField('skills', form.skills.filter((skill) => skill !== skillToRemove))
  }

  return (
    <AppShell title="My Profile">
      <section className="profile-banner">
        <b>{initials}</b>
        <div><h2>{form.name}</h2><p>{[form.degree, formatLocation(form)].filter(Boolean).join(' · ')}</p></div>
        <button className="secondary-button" type="button"><span className="material-symbol">photo_camera</span>Change Photo</button>
      </section>
      <section className="panel profile-panel">
        <h3>Personal &amp; Education Details</h3>
        <div className="form-grid">
          <label>Full Name<input value={form.name} onChange={(e) => updateField('name', e.target.value)} placeholder="Enter Name" /></label>
          <label>Email<input type="email" value={form.email} onChange={(e) => updateField('email', e.target.value)} placeholder="Enter Email" /></label>
          <Suspense fallback={<p className="location-loading">Loading location options...</p>}>
            <LocationFields
              country={form.country}
              state={form.state}
              city={form.city}
              onChange={updateLocation}
            />
          </Suspense>
          <label>University
            <select value={form.university} onChange={(e) => changeUniversity(e.target.value)}>
              <option value="">Select university</option>
              <SelectOptions options={universityOptions} value={form.university} />
            </select>
          </label>
          <label>Degree &amp; Graduation
            <select value={form.degree} onChange={(e) => updateField('degree', e.target.value)}>
              <option value="">Select degree</option>
              <SelectOptions options={degreeOptions} value={form.degree} />
            </select>
          </label>
          <label>Target Role
            <select value={form.headline} onChange={(e) => updateField('headline', e.target.value)}>
              <SelectOptions options={targetRoles} value={form.headline} />
            </select>
          </label>
        </div>
      </section>
      <section className="panel profile-panel">
        <h3>Career Interests &amp; Technical Skills</h3>
        <div className="profile-section"><span>Target Roles</span><p><b>{form.headline}</b></p></div>
        <div className="profile-section">
          <span>Current Technical Skills</span>
          {form.skills.length > 0
            ? <p>{form.skills.map((skill) => (
              <button
                className="green-tag skill-tag"
                key={skill}
                type="button"
                aria-label={`Remove ${skill}`}
                onClick={() => removeSkill(skill)}
              >
                {skill}<span className="material-symbol" aria-hidden="true">close</span>
              </button>
            ))}</p>
            : <p>No skills added to your profile yet.</p>}
          <form className="skill-entry" onSubmit={addSkill}>
            <input
              list="technical-skill-options"
              value={newSkill}
              onChange={(event) => setNewSkill(event.target.value)}
              placeholder="Choose or enter a technical skill"
              aria-label="Technical skill"
            />
            <datalist id="technical-skill-options">
              {technicalSkillOptions.map((skill) => <option key={skill} value={skill} />)}
            </datalist>
            <button className="secondary-button" type="submit" disabled={!newSkill.trim()}>Add Skill</button>
          </form>
        </div>
        {saveError && <p className="form-error" role="alert">{saveError}</p>}
        {saved && <p className="form-error" role="status" style={{ color: '#065f46' }}>Profile saved successfully.</p>}
        <button className="primary-button profile-save" type="button" onClick={saveProfile}>Save Profile</button>
      </section>
    </AppShell>
  )
}
