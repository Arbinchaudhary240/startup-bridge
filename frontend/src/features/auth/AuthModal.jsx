import { useState } from 'react'
import { useAuth } from '../../context/useAuth'
import BrandMark from '../../components/BrandMark'

const INITIAL_FORM = {
  username: '',
  first_name: '',
  last_name: '',
  email: '',
  password: '',
  confirm_password: '',
}

export default function AuthModal({
  mode: initialMode = 'login',
  onClose,
  onRegistered,
  onAuthenticated,
}) {
  const { login, register } = useAuth()

  const [mode, setMode] = useState(initialMode)
  const [form, setForm] = useState(INITIAL_FORM)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})
  const [showPassword, setShowPassword] = useState(false)

  const isRegister = mode === 'register'

  function updateField(event) {
    const { name, value } = event.target

    setForm((current) => ({
      ...current,
      [name]: value,
    }))

    setFieldErrors((current) => ({ ...current, [name]: '' }))
    if (error) setError('')
  }

  function switchMode(nextMode) {
    setMode(nextMode)
    setError('')
    setFieldErrors({})
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setFieldErrors({})

    if (loading) return

    if (isRegister && form.password !== form.confirm_password) {
      setFieldErrors({ confirm_password: 'Passwords do not match.' })
      document.getElementById('confirm_password')?.focus()
      return
    }

    setLoading(true)

    try {
      if (isRegister) {
        const username = form.username.trim().toLowerCase()
        await register({ ...form, username })
        setMode('login')
        setForm({ ...INITIAL_FORM, username })
        onRegistered?.()
        return
      }

      const authenticatedUser = await login(
        form.username,
        form.password,
      )

      onAuthenticated?.(authenticatedUser)
    } catch (requestError) {
      const responseData = requestError.data
      if (isRegister && responseData && typeof responseData === 'object' && !Array.isArray(responseData)) {
        const serverFieldErrors = Object.fromEntries(
          Object.entries(responseData)
            .filter(([name]) => name in INITIAL_FORM)
            .map(([name, value]) => [
              name,
              Array.isArray(value) ? value.join(' ') : String(value),
            ]),
        )
        if (Object.keys(serverFieldErrors).length > 0) {
          setFieldErrors(serverFieldErrors)
          setError('Please check the highlighted fields and try again.')
          const firstInvalidField = Object.keys(serverFieldErrors)[0]
          document.getElementById(firstInvalidField)?.focus()
        } else {
          setError(requestError.message || 'Authentication failed.')
        }
      } else {
        setError(requestError.message || 'Authentication failed.')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div
      className="auth-overlay"
      role="presentation"
      onMouseDown={(event) => {
        if (event.button === 0 && event.target === event.currentTarget && !loading) {
          onClose?.()
        }
      }}
    >
      <section
        className={`auth-modal ${isRegister ? 'auth-modal-register' : 'auth-modal-login'}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="auth-title"
      >
        <button
          className="auth-close"
          type="button"
          aria-label="Close authentication form"
          onClick={onClose}
          disabled={loading}
        >
          ×
        </button>

        <div className="auth-brand-mark" aria-hidden="true">
          <BrandMark />
        </div>

        <p className="auth-eyebrow">YOUR STUDENT BUILDING COMMUNITY</p>

        <h2 id="auth-title">
          {isRegister ? 'Make room for what’s next.' : 'Good to have you back.'}
        </h2>

        <p className="auth-subtitle">
          {isRegister
            ? 'Meet other students, learn by building, and find a project that gets you excited.'
            : 'Sign in to pick up where you left off and keep learning with your community.'}
        </p>

        {error && (
          <p className="auth-error" role="alert">
            <span aria-hidden="true">!</span>
            {error}
          </p>
        )}

        <form className="auth-form" onSubmit={handleSubmit}>
          {isRegister && (
            <label htmlFor="first_name">
              First name <span className="auth-required">Required</span>
              <input
                id="first_name"
                name="first_name"
                autoComplete="given-name"
                placeholder="Your first name"
                value={form.first_name}
                onChange={updateField}
                required
                aria-invalid={Boolean(fieldErrors.first_name)}
                aria-describedby={fieldErrors.first_name ? 'first_name-error' : undefined}
                minLength={2}
                maxLength={50}
              />
              {fieldErrors.first_name && <span className="auth-field-error" id="first_name-error">{fieldErrors.first_name}</span>}
            </label>
          )}

          {isRegister && (
            <label htmlFor="last_name">
              Last name <span className="auth-required">Required</span>
              <input
                id="last_name"
                name="last_name"
                autoComplete="family-name"
                placeholder="Your last name"
                value={form.last_name}
                onChange={updateField}
                required
                aria-invalid={Boolean(fieldErrors.last_name)}
                aria-describedby={fieldErrors.last_name ? 'last_name-error' : undefined}
                minLength={2}
                maxLength={50}
              />
              {fieldErrors.last_name && <span className="auth-field-error" id="last_name-error">{fieldErrors.last_name}</span>}
            </label>
          )}

          <label htmlFor="username">
            Username {isRegister && <span className="auth-required">Required</span>}
            <input
              id="username"
              name="username"
              autoComplete="username"
              placeholder="Choose your username"
              value={form.username}
              onChange={updateField}
              required
              aria-invalid={Boolean(fieldErrors.username)}
              aria-describedby={fieldErrors.username ? 'username-error' : undefined}
              minLength={isRegister ? 3 : undefined}
              maxLength={isRegister ? 30 : 150}
            />
            {fieldErrors.username && <span className="auth-field-error" id="username-error">{fieldErrors.username}</span>}
          </label>

          {isRegister && (
            <>
              <label htmlFor="email">
                Email address <span className="auth-required">Required</span>
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={updateField}
                  required
                  aria-invalid={Boolean(fieldErrors.email)}
                  aria-describedby={fieldErrors.email ? 'email-error' : undefined}
                  maxLength={254}
                />
                {fieldErrors.email && <span className="auth-field-error" id="email-error">{fieldErrors.email}</span>}
              </label>
            </>
          )}

          <label htmlFor="password">
            Password {isRegister && <span className="auth-required">Required</span>}
            <span className="password-input-wrap">
              <input
                id="password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete={isRegister ? 'new-password' : 'current-password'}
                placeholder={isRegister ? 'Create a strong password' : 'Enter your password'}
                value={form.password}
                onChange={updateField}
                required
                aria-invalid={Boolean(fieldErrors.password)}
                aria-describedby={fieldErrors.password ? 'password-error' : undefined}
                minLength={isRegister ? 8 : undefined}
              />
              <button
                className="password-visibility-toggle"
                type="button"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                aria-pressed={showPassword}
                aria-controls="password"
                onClick={() => setShowPassword((visible) => !visible)}
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  {showPassword ? (
                    <>
                      <path d="M3 3l18 18" />
                      <path d="M10.6 10.6a2 2 0 002.8 2.8" />
                      <path d="M9.9 5.2A10.8 10.8 0 0112 5c5.5 0 9 7 9 7a15 15 0 01-3.1 3.8M6.2 6.2C3.9 7.8 3 12 3 12s3.5 7 9 7a10 10 0 004-.8" />
                    </>
                  ) : (
                    <>
                      <path d="M2.5 12s3.5-7 9.5-7 9.5 7 9.5 7-3.5 7-9.5 7-9.5-7-9.5-7z" />
                      <circle cx="12" cy="12" r="3" />
                    </>
                  )}
                </svg>
              </button>
            </span>
            {fieldErrors.password && <span className="auth-field-error" id="password-error">{fieldErrors.password}</span>}
          </label>

          {isRegister && (
            <label htmlFor="confirm_password">
              Confirm password <span className="auth-required">Required</span>
              <span className="password-input-wrap">
                <input
                  id="confirm_password"
                  name="confirm_password"
                  type="password"
                  autoComplete="new-password"
                  placeholder="Enter your password again"
                  value={form.confirm_password}
                  onChange={updateField}
                  required
                  aria-invalid={Boolean(fieldErrors.confirm_password)}
                  aria-describedby={fieldErrors.confirm_password ? 'confirm_password-error' : undefined}
                  minLength={8}
                />
              </span>
              {fieldErrors.confirm_password && <span className="auth-field-error" id="confirm_password-error">{fieldErrors.confirm_password}</span>}
            </label>
          )}

          <button
            className="auth-submit"
            type="submit"
            disabled={loading}
          >
            {loading
              ? 'Please wait...'
              : isRegister
                ? 'Create account'
                : 'Log in'}
            {!loading && <span aria-hidden="true">→</span>}
          </button>
        </form>

        <p className="auth-switch">
          {isRegister
            ? 'Already have an account? '
            : "Don't have an account? "}

          <button
            type="button"
            onClick={() => switchMode(isRegister ? 'login' : 'register')}
            disabled={loading}
          >
            {isRegister ? 'Log in' : 'Create an account'}
          </button>
        </p>

        <p className="auth-security-note">
          No experience needed. Just a willingness to learn.
        </p>
      </section>
    </div>
  )
}
