import { Link } from 'react-router-dom'
import AppShell from '../components/AppShell'

const templates = [
  ['Professional', 'ATS 95%', 'Classic single-column hierarchy ideal for corporate, consulting, and enterprise roles.', 'green'],
  ['Modern', 'Popular', 'Balanced typography and subtle accent headers tailored for product and SaaS teams.', 'blue'],
  ['Minimal', 'Clean', 'Generous whitespace and crisp dividers for maximum readability.', 'green'],
  ['Technical', 'Engineering', 'Prioritizes technical skill matrix, GitHub links, and architecture project bullets.', 'blue'],
  ['Fresher', 'Students', 'Places education, coursework, certifications, and academic projects front and center.', 'green'],
  ['Experienced', 'Senior', 'Designed for multi-year leadership impact and measurable outcomes.', 'amber'],
]

export default function TemplatesPage() {
  return (
    <AppShell title="Resume Templates">
      <div className="page-heading">
        <div><h2>ATS-Tested Resume Templates</h2><p>Choose a layout tuned for your career stage and target industry.</p></div>
      </div>
      <div className="template-grid">
        {templates.map(([name, badge, description, color]) => (
          <article className="template-card" key={name}>
            <div className="template-preview"><i /><b /><span /><span /><span /></div>
            <div className="template-card-heading"><h3>{name}</h3><b className={color}>{badge}</b></div>
            <p>{description}</p>
            <Link className="primary-button template-use" to={`/create-resume?template=${encodeURIComponent(name)}`}>Use Template</Link>
          </article>
        ))}
      </div>
    </AppShell>
  )
}
