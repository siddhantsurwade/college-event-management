import { useState, useEffect, useCallback } from 'react'

/**
 * Parses the current browser URL (hash, pathname, search) into route name and parameters
 */
export function parseRoute() {
  if (typeof window === 'undefined') {
    return { route: 'listing', eventId: null }
  }

  const hash = window.location.hash || ''
  const cleanHash = hash.replace(/^#\/?/, '').trim()

  // 1. Dashboard routes
  if (cleanHash === 'dashboard/new') {
    return { route: 'event-new', eventId: null }
  }

  const editMatch = cleanHash.match(/^dashboard\/edit\/(.+)$/)
  if (editMatch && editMatch[1]) {
    return { route: 'event-edit', eventId: editMatch[1] }
  }

  if (cleanHash === 'dashboard') {
    return { route: 'dashboard', eventId: null }
  }

  // 2. College Admin Panel routes
  if (cleanHash === 'admin' || cleanHash === 'admin/groups') {
    return { route: 'admin', eventId: null }
  }

  // 3. Auth routes
  if (cleanHash.startsWith('login')) {
    return { route: 'login', eventId: null }
  }

  if (cleanHash.startsWith('reset-password')) {
    return { route: 'reset-password', eventId: null }
  }

  // Temporary local style-preview route for Stage 1 design review
  if (cleanHash === 'style-preview' || cleanHash === 'preview') {
    return { route: 'style-preview', eventId: null }
  }

  // 4. Event Detail route (e.g. #/events/event-slug or #events/slug or #slug)
  const eventMatch = cleanHash.match(/^(?:events?\/)?([a-zA-Z0-9_-]+)$/)
  if (eventMatch && eventMatch[1] && eventMatch[1] !== 'events' && eventMatch[1] !== 'event' && eventMatch[1] !== 'style-preview' && eventMatch[1] !== 'preview') {
    return { route: 'event', eventId: eventMatch[1] }
  }

  // 4. Query Parameter Fallback (?event=id or ?id=id)
  const params = new URLSearchParams(window.location.search)
  const queryId = params.get('event') || params.get('id')
  if (queryId) {
    return { route: 'event', eventId: queryId }
  }

  // 5. Pathname Fallback (/events/id)
  const pathnameMatch = window.location.pathname.match(/\/events?\/([a-zA-Z0-9_-]+)/)
  if (pathnameMatch && pathnameMatch[1]) {
    return { route: 'event', eventId: pathnameMatch[1] }
  }

  return { route: 'listing', eventId: null }
}

export function getEventIdFromUrl() {
  return parseRoute().eventId
}

export function useRouter() {
  const [currentRouteState, setCurrentRouteState] = useState(() => parseRoute())

  useEffect(() => {
    const handleUrlChange = () => {
      const parsed = parseRoute()
      setCurrentRouteState(parsed)
    }

    window.addEventListener('hashchange', handleUrlChange)
    window.addEventListener('popstate', handleUrlChange)

    return () => {
      window.removeEventListener('hashchange', handleUrlChange)
      window.removeEventListener('popstate', handleUrlChange)
    }
  }, [])

  const navigateToListing = useCallback(() => {
    window.location.hash = '#/'
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])

  const navigateToEvent = useCallback((eventId) => {
    window.location.hash = `#/events/${eventId}`
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])

  const navigateToLogin = useCallback(() => {
    window.location.hash = '#/login'
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])

  const navigateToResetPassword = useCallback(() => {
    window.location.hash = '#/reset-password'
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])

  const navigateToDashboard = useCallback(() => {
    window.location.hash = '#/dashboard'
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])

  const navigateToAdmin = useCallback(() => {
    window.location.hash = '#/admin'
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])

  const navigateToNewEvent = useCallback(() => {
    window.location.hash = '#/dashboard/new'
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])

  const navigateToEditEvent = useCallback((eventId) => {
    window.location.hash = `#/dashboard/edit/${eventId}`
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])

  const navigateToStylePreview = useCallback(() => {
    window.location.hash = '#/style-preview'
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])

  return {
    route: currentRouteState.route,
    selectedEventId: currentRouteState.eventId,
    navigateToListing,
    navigateToEvent,
    navigateToLogin,
    navigateToResetPassword,
    navigateToDashboard,
    navigateToAdmin,
    navigateToNewEvent,
    navigateToEditEvent,
    navigateToStylePreview,
  }
}
