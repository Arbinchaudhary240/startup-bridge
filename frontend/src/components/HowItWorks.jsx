import { Link } from 'react-router-dom'

const STEPS = [
  {
    number: '01',
    title: 'Bring a curious mind',
    description: 'You do not need a perfect idea or years of experience. Start with a problem you care about.',
  },
  {
    number: '02',
    title: 'Meet your project crew',
    description: 'Find learners with different skills and make a plan that feels doable for everyone.',
  },
  {
    number: '03',
    title: 'Build, learn, repeat',
    description: 'Share progress, ask questions, and grow your confidence by making something real.',
  },
]

export default function HowItWorks() {
  return (
    <section className="how-section" id="how-it-works">
      <div className="section-heading">
        <div>
          <span className="section-eyebrow">Your next chapter starts here</span>
          <h2>You can start right where you are.</h2>
          <p>No gatekeeping. No pressure to know it all. Just people learning through projects.</p>
        </div>
      </div>

      <div className="how-grid student-steps">
        {STEPS.map((step) => (
          <article className="how-card" key={step.number}>
            <span className="how-number">{step.number}</span>
            <h3>{step.title}</h3>
            <p>{step.description}</p>
          </article>
        ))}
      </div>
      <div className="how-actions">
        <Link className="button button-primary" to="/register">Find your starting point <span aria-hidden="true">→</span></Link>
      </div>
    </section>
  )
}
