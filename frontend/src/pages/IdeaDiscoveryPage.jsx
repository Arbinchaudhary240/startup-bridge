import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useDebouncedValue } from '../hooks/useDebouncedValue'
import { getIdeas } from '../features/ideas/ideasApi'
import { useAuth } from '../context/useAuth'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'

const EMPTY_PAGE = { results: [], count: 0 }

function getOwnerName(owner) {
  if (!owner || typeof owner !== 'object') return 'Community member'
  return [owner.first_name, owner.last_name].filter(Boolean).join(' ')
    || owner.username
    || 'Community member'
}

function formatDate(value) {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  return new Intl.DateTimeFormat(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date)
}

export default function IdeaDiscoveryPage() {
  const { user, authLoading } = useAuth()
  const [search, setSearch] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const [pageData, setPageData] = useState(EMPTY_PAGE)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [retryCount, setRetryCount] = useState(0)
  const debouncedSearch = useDebouncedValue(search, 300)
  const pageCount = Math.ceil(pageData.count / 12)

  useEffect(() => {
    const controller = new AbortController()

    async function loadIdeas() {
      setLoading(true)
      setError('')

      try {
        const result = await getIdeas({
          search: debouncedSearch,
          page: currentPage,
          signal: controller.signal,
        })
        setPageData(result)
      } catch (requestError) {
        if (requestError.name !== 'AbortError') {
          setError(requestError.message || 'Could not load ideas.')
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    }

    loadIdeas()
    return () => controller.abort()
  }, [debouncedSearch, currentPage, retryCount])

  function updateSearch(value) {
    setSearch(value)
    setCurrentPage(1)
  }

  return (
    <div className="app-shell">
      <Navbar />
      <main className="page-container idea-discovery-page">
        <header className="idea-discovery-heading">
          <div>
            <p className="eyebrow">IDEAS START HERE</p>
            <h1>Find an idea worth building.</h1>
            <p>Explore what people are thinking about, get inspired, and find a problem you’d love to help solve.</p>
          </div>
          {!authLoading && (
            <Link className="button button-secondary" to={user ? '/ideas/new' : '/register'}>
              {user ? 'Share an idea' : 'Join the community'} <span aria-hidden="true">→</span>
            </Link>
          )}
        </header>

        <section className="idea-discovery-tools" aria-label="Search ideas">
          <label htmlFor="idea-search">Search ideas</label>
          <div className="idea-search-control">
            <span aria-hidden="true">⌕</span>
            <input
              id="idea-search"
              type="search"
              value={search}
              placeholder="Search a topic, problem, or person"
              onChange={(event) => updateSearch(event.target.value)}
            />
          </div>
          <p>{pageData.count} {pageData.count === 1 ? 'idea' : 'ideas'} to explore</p>
        </section>

        {loading && <p className="state-panel" role="status">Finding ideas…</p>}

        {!loading && error && (
          <div className="state-panel error-panel" role="alert">
            <p>{error}</p>
            <button className="button button-secondary" type="button" onClick={() => setRetryCount((count) => count + 1)}>Try again</button>
          </div>
        )}

        {!loading && !error && pageData.results.length === 0 && (
          <section className="idea-empty-state">
            <span aria-hidden="true">✦</span>
            <h2>{search ? 'No matching ideas yet' : 'The idea board is ready for its first spark'}</h2>
            <p>{search ? 'Try another search to explore more topics.' : 'Check back soon for fresh ideas from the community.'}</p>
            {search && <button className="button button-secondary" type="button" onClick={() => updateSearch('')}>Clear search</button>}
          </section>
        )}

        {!loading && !error && pageData.results.length > 0 && (
          <div className="idea-card-grid">
            {pageData.results.map((idea) => (
              <article className="idea-card" key={idea.id}>
                <div className="idea-card-mark" aria-hidden="true">✦</div>
                <p className="idea-card-kicker">COMMUNITY IDEA</p>
                <h2>{idea.title}</h2>
                <p className="idea-card-description">{idea.description}</p>
                <footer className="idea-card-footer">
                  <span className="idea-author-avatar" aria-hidden="true">{getOwnerName(idea.owner).charAt(0).toUpperCase()}</span>
                  <span>Shared by <strong>{getOwnerName(idea.owner)}</strong></span>
                  {formatDate(idea.created_at) && <time dateTime={idea.created_at}>{formatDate(idea.created_at)}</time>}
                </footer>
              </article>
            ))}
          </div>
        )}

        {!loading && !error && pageCount > 1 && (
          <nav className="idea-pagination" aria-label="Idea pages">
            <p>Page {currentPage} of {pageCount}</p>
            <div>
              <button className="button button-secondary button-small" type="button" onClick={() => setCurrentPage((page) => Math.max(1, page - 1))} disabled={currentPage === 1}>Previous</button>
              <button className="button button-secondary button-small" type="button" onClick={() => setCurrentPage((page) => Math.min(pageCount, page + 1))} disabled={currentPage === pageCount}>Next</button>
            </div>
          </nav>
        )}
      </main>
      <Footer />
    </div>
  )
}
