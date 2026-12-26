import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getMyIdeas } from '../features/ideas/ideasApi'
import { useAuth } from '../context/useAuth'

const EMPTY_PAGE = { results: [], count: 0 }
const PAGE_SIZE = 12

export default function DashboardPage() {
  const { user } = useAuth()
  const [pageData, setPageData] = useState(EMPTY_PAGE)
  const [currentPage, setCurrentPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [retryCount, setRetryCount] = useState(0)
  const pageCount = Math.ceil(pageData.count / PAGE_SIZE)

  useEffect(() => {
    const controller = new AbortController()

    async function loadIdeas() {
      setLoading(true)
      setError('')

      try {
        const result = await getMyIdeas({
          page: currentPage,
          signal: controller.signal,
        })
        setPageData(result)
      } catch (requestError) {
        if (requestError.name !== 'AbortError') {
          setError(requestError.message || 'Could not load your ideas.')
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    }

    loadIdeas()
    return () => controller.abort()
  }, [currentPage, retryCount])

  return (
    <main className="page-container idea-discovery-page">
      <header className="idea-discovery-heading">
        <div>
          <p className="eyebrow">YOUR SPACE</p>
          <h1>Your ideas, in one place.</h1>
          <p>
            Welcome{user?.first_name ? `, ${user.first_name}` : ''}. Review the
            ideas you’ve shared with the community.
          </p>
        </div>
        <Link className="button button-primary" to="/ideas/new">
          Share an idea <span aria-hidden="true">→</span>
        </Link>
      </header>

      {error && (
        <div className="state-panel error-panel" role="alert">
          <p>{error}</p>
          <button
            className="button button-secondary"
            type="button"
            onClick={() => setRetryCount((count) => count + 1)}
          >
            Try again
          </button>
        </div>
      )}

      {loading && <p className="state-panel" role="status">Loading your ideas…</p>}

      {!loading && !error && pageData.results.length === 0 && (
        <section className="idea-empty-state">
          <span aria-hidden="true">✦</span>
          <h2>No ideas shared yet</h2>
          <p>Start with a short title and a clear description to share it with the community.</p>
          <Link className="button button-primary" to="/ideas/new">Share your first idea</Link>
          <Link className="button button-secondary" to="/ideas">Explore community ideas</Link>
        </section>
      )}

      {!loading && !error && pageData.results.length > 0 && (
        <>
          <p className="idea-list-count">
            {pageData.count} {pageData.count === 1 ? 'idea' : 'ideas'}
          </p>
          <div className="idea-card-grid">
            {pageData.results.map((idea) => (
              <article className="idea-card" key={idea.id}>
                <div className="idea-card-mark" aria-hidden="true">✦</div>
                <p className="idea-card-kicker">YOUR IDEA</p>
                <h2>{idea.title}</h2>
                <p className="idea-card-description">{idea.description}</p>
                <footer className="idea-card-footer">
                  <span className="idea-author-avatar" aria-hidden="true">
                    {(user?.first_name || user?.username || 'Y').charAt(0).toUpperCase()}
                  </span>
                  <span>Shared by <strong>you</strong></span>
                  {idea.created_at && (
                    <time dateTime={idea.created_at}>
                      {new Intl.DateTimeFormat(undefined, {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      }).format(new Date(idea.created_at))}
                    </time>
                  )}
                </footer>
              </article>
            ))}
          </div>
          {pageCount > 1 && (
            <nav className="idea-pagination" aria-label="Your idea pages">
              <p>Page {currentPage} of {pageCount}</p>
              <div>
                <button
                  className="button button-secondary button-small"
                  type="button"
                  onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
                  disabled={currentPage === 1}
                >
                  Previous
                </button>
                <button
                  className="button button-secondary button-small"
                  type="button"
                  onClick={() => setCurrentPage((page) => Math.min(pageCount, page + 1))}
                  disabled={currentPage === pageCount}
                >
                  Next
                </button>
              </div>
            </nav>
          )}
        </>
      )}
    </main>
  )
}
