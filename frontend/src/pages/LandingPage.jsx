import { Link } from 'react-router-dom'
import Brand from '../components/Brand'
import ThemeToggle from '../components/ThemeToggle'

const features = [
  ['description', 'Smart Resume Builder', '8-step guided editor with drag-and-drop sections ordering, live preview, and clean PDF export.'],
  ['bar_chart', 'AI Skill Gap Analysis', 'Compare your resume against any job description to surface matched skills, gaps, and fit.'],
  ['school', 'Learning Paths', 'Prioritized courses, estimated study hours, and progress tracking for every missing skill.'],
  ['grid_view', '6 ATS Templates', 'Switch between Professional, Modern, Minimal, Technical, Fresher, and Experienced layouts.'],
]

const steps = [
  ['description', 'STEP 1', 'Build or upload your resume', 'Start from an ATS-tested template or import an existing resume into the structured 8-step builder.'],
  ['travel_explore', 'STEP 2', 'Compare against target roles', 'Paste a job description to see your skill match percentage, matched keywords, and missing competencies.'],
  ['trending_up', 'STEP 3', 'Close gaps & export PDF', 'Follow curated learning recommendations, update your skills, and export a tailored PDF resume.'],
]

export default function LandingPage() {
  return (
    <div className="landing">
      <header className="landing-header">
        <div className="landing-container header-inner">
          <Brand />
          <nav className="landing-nav" aria-label="Primary navigation">
            <a href="#features">Features</a>
            <a href="#how-it-works">How It Works</a>
            <a href="#faq">FAQ</a>
          </nav>
          <div className="header-actions">
            <ThemeToggle />
            <Link className="secondary-button sign-in" to="/login">Sign In</Link>
            <Link className="primary-button" to="/signup">Get Started</Link>
          </div>
        </div>
      </header>

      <main>
        <section className="hero-section landing-container">
          <div className="hero-copy">
            <div className="eyebrow"><span className="material-symbol">verified</span>ATS-Ready Resumes &amp; Skill Intelligence</div>
            <h1>Build Your Future-<br />Ready Career</h1>
            <p>Create ATS-friendly resumes in minutes, benchmark your technical skills against real job descriptions, and follow a personalized roadmap to close every skill gap.</p>
            <div className="hero-actions">
              <Link className="primary-button large" to="/signup">Get Started <span className="material-symbol">arrow_forward</span></Link>
              <a className="secondary-button large" href="#features">Explore Features</a>
            </div>
            <div className="proof-list">
              <span><i className="material-symbol">check_circle</i>Free for students</span>
              <span><i className="material-symbol">check_circle</i>6 ATS-tested templates</span>
              <span><i className="material-symbol">check_circle</i>Instant PDF export</span>
            </div>
          </div>

          <div className="preview-card">
            <div className="preview-titlebar">
              <div className="window-dots"><i /><i /><i /></div>
              <span>Skill Gap Report — Java Full Stack Developer</span>
              <b>Live Preview</b>
            </div>
            <div className="preview-body">
              <div className="metric-row">
                <div><span>ATS Score</span><strong>88%</strong></div>
                <div><span>Skill Match</span><strong className="indigo">56%</strong></div>
                <div><span>Missing</span><strong className="red">4</strong></div>
              </div>
              <div className="progress-label"><strong>Role Readiness Progress</strong><span>5 / 9 required skills</span></div>
              <div className="progress-track"><i /></div>
              <div className="skill-row">
                <div><strong>Matched Skills</strong><p><b>Java</b><b>OOP</b><b>MySQL</b><b>HTML &amp; CSS</b></p></div>
                <div><strong>Missing Skills</strong><p><b className="missing">Spring Security</b><b className="missing">Microservices</b><b className="missing">Docker</b><b className="missing">AWS</b></p></div>
              </div>
            </div>
          </div>
        </section>

        <section id="features" className="landing-section landing-container">
          <h2>Everything needed to move from applicant to shortlist</h2>
          <p className="section-lead">Structured authoring, objective ATS scoring, and targeted upskilling in one unified workspace.</p>
          <div className="feature-grid">
            {features.map(([icon, title, text]) => (
              <article className="feature-card" key={title}>
                <span className="feature-icon material-symbol">{icon}</span>
                <h3>{title}</h3>
                <p>{text}</p>
              </article>
            ))}
          </div>
        </section>

        <section id="how-it-works" className="landing-section landing-container">
          <h2>How CareerCraft works</h2>
          <p className="section-lead">Three focused steps from draft resume to interview-ready application.</p>
          <div className="steps-grid">
            {steps.map(([icon, step, title, text]) => (
              <article className="step-card" key={title}>
                <div><span>{step}</span><i className="material-symbol">{icon}</i></div>
                <h3>{title}</h3>
                <p>{text}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="landing-section landing-container">
          <h2>Trusted by students and career switchers</h2>
          <div className="testimonial-grid">
            <article><p>“The skill gap breakdown showed I was missing Spring Security and Docker for backend roles. Two weeks later I landed three technical interviews.”</p><div className="testimonial-person"><b>PR</b><span><strong>Priya Raman</strong><small>CS Graduate, Java Developer</small></span></div></article>
            <article><p>“Switching from the Fresher template to the Technical layout raised my ATS score from 61% to 89% without adding fluff.”</p><div className="testimonial-person"><b>DM</b><span><strong>David Morales</strong><small>Software Engineering Intern</small></span></div></article>
            <article><p>“Having my resume versions, target job descriptions, and course progress in one place made job hunting feel organized.”</p><div className="testimonial-person"><b>SL</b><span><strong>Sarah Lin</strong><small>Full Stack Engineer</small></span></div></article>
          </div>
        </section>

        <section id="faq" className="faq-section">
          <div className="landing-container faq-inner">
            <h2>Frequently asked questions</h2>
            <details open><summary>Are CareerCraft resumes ATS-friendly?</summary><p>Yes. Every template uses single-column or clean semantic hierarchy, standard headings, and machine-readable PDF text so applicant tracking systems parse your experience accurately.</p></details>
            <details><summary>How does AI Skill Gap Analysis work?</summary><p>Your resume is compared with a target role to identify matched competencies and missing skills.</p></details>
            <details><summary>Can I export and edit multiple resume versions?</summary><p>Yes. Save, duplicate, edit, and export tailored resume versions from My Resumes.</p></details>
          </div>
        </section>
      </main>

      <footer className="landing-footer">
        <div className="landing-container footer-inner"><strong>CareerCraft <small>© 2026 CareerCraft. Built for modern job seekers.</small></strong><nav><a href="#privacy">Privacy</a><a href="#terms">Terms</a><a href="#faq">Support</a></nav></div>
      </footer>
    </div>
  )
}
