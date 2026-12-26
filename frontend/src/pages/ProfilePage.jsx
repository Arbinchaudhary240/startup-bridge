import { useEffect, useState } from 'react'
import { apiRequest } from '../lib/apiClient'
import { useAuth } from '../context/useAuth'

export default function ProfilePage() {
  const { user } = useAuth()
  const [form, setForm] = useState({
    bio: '',
    skills: '',
    experience_level: '',
    github_url: '',
    portfolio_url: '',
  })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    apiRequest('/profile/')
      .then((profile) => {
        if (active) setForm({
          bio: profile.bio || '',
          skills: profile.skills || '',
          experience_level: profile.experience_level || '',
          github_url: profile.github_url || '',
          portfolio_url: profile.portfolio_url || '',
        })
      })
      .catch((requestError) => {
        if (active) setError(requestError.message || 'Could not load your profile.')
      })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [])

  async function handleSubmit(event) {
    event.preventDefault()
    setSaving(true)
    setError('')
    setMessage('')
    try {
      await apiRequest('/profile/', {
        method: 'PATCH',
        body: {
          bio: form.bio,
          skills: form.skills,
          experience_level: form.experience_level,
          github_url: form.github_url,
          portfolio_url: form.portfolio_url,
        },
      })
      setMessage('Your profile has been saved.')
    } catch (requestError) {
      setError(requestError.message || 'Could not save your profile.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <main className="page-container narrow-page profile-page">
      <header className="page-heading"><div><p className="eyebrow">YOUR STUDENT PROFILE</p><h1>Show people what you’re learning.</h1><p>A little context helps other students find a good way to build with you.</p></div></header>
      {loading ? <p className="state-panel" role="status">Loading profile…</p> : (
        <form className="form-panel" onSubmit={handleSubmit}>
          <div className="profile-summary">
            <div className="profile-avatar" aria-hidden="true">{(user?.first_name || user?.username || 'S').slice(0, 1).toUpperCase()}</div>
            <div>
              <h2>{[user?.first_name, user?.last_name].filter(Boolean).join(' ') || user?.username}</h2>
              <p>@{user?.username} <span aria-hidden="true">·</span> {user?.email}</p>
            </div>
          </div>
          {error && <p className="form-error" role="alert">{error}</p>}
          {message && <p className="inline-notice" role="status">{message}</p>}
          <label>About you <span className="field-hint">A few lines about what you enjoy learning or making</span><textarea rows="4" maxLength={250} value={form.bio} onChange={(event) => setForm({ ...form, bio: event.target.value })} placeholder="I’m learning frontend development and would love to build useful tools for my campus." /></label>
          <label>Skills you’re exploring <span className="field-hint">Separate skills with commas</span><input maxLength={300} value={form.skills} onChange={(event) => setForm({ ...form, skills: event.target.value })} placeholder="HTML, Python, UI design" /></label>
          <label>Experience level
            <select value={form.experience_level} onChange={(event) => setForm({ ...form, experience_level: event.target.value })}>
              <option value="">Choose what fits you</option>
              <option value="beginner">Just getting started</option>
              <option value="intermediate">Learning through projects</option>
              <option value="advanced">Ready to guide others</option>
            </select>
          </label>
          <div className="form-row">
            <label>GitHub profile<input type="url" maxLength={200} value={form.github_url} onChange={(event) => setForm({ ...form, github_url: event.target.value })} placeholder="https://github.com/you" /></label>
            <label>Portfolio or work<input type="url" maxLength={200} value={form.portfolio_url} onChange={(event) => setForm({ ...form, portfolio_url: event.target.value })} placeholder="https://your-site.dev" /></label>
          </div>
          <div className="form-actions"><button className="button button-primary" disabled={saving}>{saving ? 'Saving…' : 'Save profile'}</button></div>
        </form>
      )}
    </main>
  )
}
