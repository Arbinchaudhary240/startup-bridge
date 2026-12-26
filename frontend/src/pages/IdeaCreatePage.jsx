import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { createIdea } from '../features/ideas/ideasApi'

const TITLE_LIMIT = 200
const DESCRIPTION_LIMIT = 500

function getErrorText(value) {
  if (typeof value === 'string') return value
  if (Array.isArray(value)) return value.map(getErrorText).filter(Boolean).join(' ')
  if (value && typeof value === 'object') {
    return Object.values(value).map(getErrorText).filter(Boolean).join(' ')
  }
  return ''
}

function validateIdea(title, description) {
  const errors = {}
  const normalizedTitle = title.trim()
  const normalizedDescription = description.trim()

  if (normalizedTitle.length < 5) {
    errors.title = 'Use at least 5 characters for the title.'
  } else if (normalizedTitle.length > TITLE_LIMIT) {
    errors.title = `Keep the title to ${TITLE_LIMIT} characters or fewer.`
  }

  if (normalizedDescription.length < 10) {
    errors.description = 'Use at least 10 characters for the description.'
  } else if (normalizedDescription.length > DESCRIPTION_LIMIT) {
    errors.description = `Keep the description to ${DESCRIPTION_LIMIT} characters or fewer.`
  } else if (
    normalizedTitle
    && normalizedDescription.toLowerCase().includes(normalizedTitle.toLowerCase())
  ) {
    errors.description = 'The description should explain the idea without repeating its title.'
  }

  return errors
}

export default function IdeaCreatePage() {
  const navigate = useNavigate()
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  function updateField(setter, field) {
    return (event) => {
      setter(event.target.value)
      setFieldErrors((current) => ({ ...current, [field]: '' }))
      setError('')
    }
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (submitting) return

    const validationErrors = validateIdea(title, description)
    setFieldErrors(validationErrors)
    setError('')
    if (Object.keys(validationErrors).length > 0) {
      document.getElementById(Object.keys(validationErrors)[0])?.focus()
      return
    }

    setSubmitting(true)
    try {
      await createIdea({
        title: title.trim(),
        description: description.trim(),
      })
      navigate('/dashboard', { replace: true })
    } catch (requestError) {
      const responseData = requestError.data
      const serverFieldErrors = {}
      const otherMessages = []

      if (responseData && typeof responseData === 'object' && !Array.isArray(responseData)) {
        for (const [field, value] of Object.entries(responseData)) {
          const message = getErrorText(value)
          if (!message) continue
          if (field === 'title' || field === 'description') {
            serverFieldErrors[field] = message
          } else {
            otherMessages.push(message)
          }
        }
      }

      setFieldErrors(serverFieldErrors)
      setError(
        otherMessages.join(' ')
        || (Object.keys(serverFieldErrors).length
          ? 'Please correct the highlighted fields.'
          : requestError.message || 'Could not share your idea.'),
      )
      const firstInvalidField = Object.keys(serverFieldErrors)[0]
      if (firstInvalidField) document.getElementById(firstInvalidField)?.focus()
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="page-container idea-create-page">
      <header className="idea-discovery-heading">
        <div>
          <p className="eyebrow">SHARE WITH THE COMMUNITY</p>
          <h1>Put your idea out there.</h1>
          <p>Describe the idea clearly so others can understand what you’re exploring.</p>
        </div>
      </header>

      <form className="form-panel idea-create-form" onSubmit={handleSubmit} noValidate>
        {error && <p className="form-error" role="alert">{error}</p>}

        <label htmlFor="title">
          Idea title
          <span className="field-hint">A short name for the idea</span>
          <input
            id="title"
            name="title"
            value={title}
            onChange={updateField(setTitle, 'title')}
            minLength={5}
            maxLength={TITLE_LIMIT}
            required
            aria-invalid={Boolean(fieldErrors.title)}
            aria-describedby={fieldErrors.title ? 'title-error title-count' : 'title-count'}
          />
          {fieldErrors.title && <span className="form-error idea-field-error" id="title-error">{fieldErrors.title}</span>}
          <span className="field-hint idea-character-count" id="title-count">{title.length}/{TITLE_LIMIT}</span>
        </label>

        <label htmlFor="description">
          Description
          <span className="field-hint">What are you thinking about or hoping to explore?</span>
          <textarea
            id="description"
            name="description"
            value={description}
            onChange={updateField(setDescription, 'description')}
            minLength={10}
            maxLength={DESCRIPTION_LIMIT}
            rows={6}
            required
            aria-invalid={Boolean(fieldErrors.description)}
            aria-describedby={fieldErrors.description ? 'description-error description-count' : 'description-count'}
          />
          {fieldErrors.description && <span className="form-error idea-field-error" id="description-error">{fieldErrors.description}</span>}
          <span className="field-hint idea-character-count" id="description-count">{description.length}/{DESCRIPTION_LIMIT}</span>
        </label>

        <p className="muted">Titles need 5–200 characters; descriptions need 10–500. The description should not repeat the title.</p>

        <div className="form-actions">
          <Link className="button button-secondary" to="/dashboard">Cancel</Link>
          <button className="button button-primary" type="submit" disabled={submitting}>
            {submitting ? 'Sharing…' : 'Share idea'} <span aria-hidden="true">→</span>
          </button>
        </div>
      </form>
    </main>
  )
}
