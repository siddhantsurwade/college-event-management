import { useState, useEffect, useCallback } from 'react'

/**
 * Extracts event ID from the current URL across multiple formats:
 * 1. Hash: #/events/event-id or #/event/event-id or #event-id
 * 2. Search query: ?event=event-id or ?id=event-id
 * 3. Pathname: /events/event-id or /event/event-id
 */
export function getEventIdFromUrl() {
  if (typeof window === 'undefined') return null

  // 1. Check Hash (best for static sites & local dev servers)
  const hash = window.location.hash
  if (hash) {
    const cleanHash = hash.replace(/^#\/?/, '') // e.g. "events/ai-ml-workshop-2026" or "ai-ml-workshop-2026"
    const match = cleanHash.match(/(?:events?\/)?([a-zA-Z0-9_-]+)/)
    if (match && match[1] && match[1] !== 'events' && match[1] !== 'event') {
      return match[1]
    }
  }

  // 2. Check Query Parameters
  const params = new URLSearchParams(window.location.search)
  const queryId = params.get('event') || params.get('id')
  if (queryId) return queryId

  // 3. Check Pathname
  const pathname = window.location.pathname
  const pathMatch = pathname.match(/\/events?\/([a-zA-Z0-9_-]+)/)
  if (pathMatch && pathMatch[1]) {
    return pathMatch[1]
  }

  return null
}

export function useRouter() {
  const [selectedEventId, setSelectedEventId] = useState(() => getEventIdFromUrl())

  useEffect(() => {
    const handleUrlChange = () => {
      const eventId = getEventIdFromUrl()
      setSelectedEventId(eventId)
    }

    // Listen to browser navigation (back/forward and hash changes)
    window.addEventListener('hashchange', handleUrlChange)
    window.addEventListener('popstate', handleUrlChange)

    return () => {
      window.removeEventListener('hashchange', handleUrlChange)
      window.removeEventListener('popstate', handleUrlChange)
    }
  }, [])

  const navigateToEvent = useCallback((eventId) => {
    setSelectedEventId(eventId)
    window.location.hash = `#/events/${eventId}`
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])

  const navigateToListing = useCallback(() => {
    setSelectedEventId(null)
    window.location.hash = '#/'
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])

  return {
    selectedEventId,
    navigateToEvent,
    navigateToListing,
  }
}
