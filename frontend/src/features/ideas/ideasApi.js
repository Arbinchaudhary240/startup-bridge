import { apiRequest } from '../../lib/apiClient'

export async function getIdeas({ search = '', page = 1, signal } = {}) {
  const params = new URLSearchParams({
    page: String(page),
    page_size: '12',
  })

  if (search.trim()) params.set('search', search.trim())

  const data = await apiRequest(`/ideas/?${params.toString()}`, { signal })

  if (Array.isArray(data)) {
    return { results: data, count: data.length, next: null, previous: null }
  }
  if (Array.isArray(data?.results) && Number.isInteger(data.count)) return data

  throw new Error('Unexpected ideas list response from the server.')
}

export async function getMyIdeas({ page = 1, signal } = {}) {
  const params = new URLSearchParams({
    page: String(page),
    page_size: '12',
  })
  const data = await apiRequest(`/my-ideas/?${params.toString()}`, { signal })

  if (Array.isArray(data)) {
    return { results: data, count: data.length, next: null, previous: null }
  }
  if (Array.isArray(data?.results) && Number.isInteger(data.count)) return data

  throw new Error('Unexpected personal ideas response from the server.')
}

export function createIdea({ title, description }) {
  return apiRequest('/ideas/create/', {
    method: 'POST',
    body: { title, description },
  })
}
