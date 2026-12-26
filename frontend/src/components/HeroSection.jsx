import { Link } from 'react-router-dom'
import BrandMark from './BrandMark'

export default function HeroSection() {
  return (
    <section className="hero-section">
      <div className="hero-content">
        <span className="hero-eyebrow"><span className="eyebrow-dot" /> FOR STUDENTS LEARNING BY BUILDING</span>
        <h1>Learn tech by <span>building together.</span></h1>

        <p>
          Find your people, try real project work, and turn what you are learning
          into something you can be proud to share.
        </p>

        <div className="hero-actions">
          <Link className="hero-primary-button" to="/ideas">
            Discover ideas <span aria-hidden="true">→</span>
          </Link>
          <Link className="hero-secondary-button" to="/register">
            Create your free profile
          </Link>
        </div>
        <p className="hero-note"><span className="note-icon" aria-hidden="true">✦</span> A welcoming place to start, learn, and make progress together.</p>
      </div>

      <div className="hero-visual" aria-label="Illustration of a student project workspace">
        <div className="visual-orbit orbit-one" />
        <div className="visual-orbit orbit-two" />
        <div className="student-workspace-card">
          <div className="workspace-card-top">
            <span className="workspace-card-mark"><BrandMark /></span>
            <span className="workspace-card-label">Example student project</span>
            <span className="workspace-card-menu" aria-hidden="true">•••</span>
          </div>
          <p className="workspace-card-kicker">IDEA IN PROGRESS</p>
          <h2>Campus, made a little easier</h2>
          <p className="workspace-card-copy">A small team. A real problem. A first version built together.</p>
          <div className="workspace-card-tags"><span>Web app</span><span>Beginner friendly</span></div>
          <div className="workspace-card-divider" />
          <div className="workspace-card-team">
            <div className="avatar-stack" aria-hidden="true"><span>J</span><span>M</span><span>A</span></div>
            <div><strong>Find your project crew</strong><small>Frontend · Design · Ideas</small></div>
            <span className="team-arrow" aria-hidden="true">↗</span>
          </div>
        </div>
        <div className="floating-note floating-note-top"><span>01</span> Learn by doing</div>
        <div className="floating-note floating-note-bottom"><span className="online-dot" /> Open to beginners</div>
      </div>
    </section>
  )
}
