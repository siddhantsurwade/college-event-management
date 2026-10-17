import React, { useState, useEffect } from 'react'
import { useRouter } from './utils/useRouter'
import {
  supabase,
  fetchLiveEvents,
  getCurrentUserSession,
  fetchOrganizerProfile,
  signOutUser,
  fetchOrganizerDashboardEvents,
} from './lib/supabase'
import { Header } from './components/Header'
import { EventList } from './components/EventList'
import { EventDetail } from './components/EventDetail'
import { LoginPage } from './components/LoginPage'
import { ResetPasswordPage } from './components/ResetPasswordPage'
import { OrganizerDashboard } from './components/OrganizerDashboard'
import { CollegeAdminPanel } from './components/CollegeAdminPanel'
import { EventForm } from './components/EventForm'
import { Footer } from './components/Footer'
import { StylePreviewPage } from './components/StylePreviewPage'

export default function App() {
  const {
    route,
    selectedEventId,
    navigateToListing,
    navigateToEvent,
    navigateToLogin,
    navigateToResetPassword,
    navigateToDashboard,
    navigateToAdmin,
    navigateToNewEvent,
    navigateToEditEvent,
  } = useRouter()

  // Public events state
  const [publicEvents, setPublicEvents] = useState([])
  const [isLoadingPublicEvents, setIsLoadingPublicEvents] = useState(true)
  const [publicErrorMessage, setPublicErrorMessage] = useState(null)
  const [publicReloadTrigger, setPublicReloadTrigger] = useState(0)

  // Auth & Organizer profile state
  const [authUser, setAuthUser] = useState(null)
  const [organizerProfile, setOrganizerProfile] = useState(null)
  const [isAuthChecking, setIsAuthChecking] = useState(true)

  // 1. Initial Session Restoration & Auth Listener
  useEffect(() => {
    let isMounted = true

    async function initAuth() {
      try {
        const { session, user } = await getCurrentUserSession()
        if (!isMounted) return

        if (session && user) {
          setAuthUser(user)
          const profile = await fetchOrganizerProfile(user.id)
          if (isMounted) {
            setOrganizerProfile(profile)
          }
        } else {
          setAuthUser(null)
          setOrganizerProfile(null)
        }
      } catch (err) {
        console.error('[CampusPulse] Auth restoration failed:', err)
      } finally {
        if (isMounted) {
          setIsAuthChecking(false)
        }
      }
    }

    initAuth()

    // Listen to Supabase auth state transitions (sign in, sign out, token refresh)
    const { data: authListener } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (!isMounted) return
        if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED') {
          if (session?.user) {
            setAuthUser(session.user)
            const profile = await fetchOrganizerProfile(session.user.id)
            if (isMounted) {
              setOrganizerProfile(profile)
            }
          }
        } else if (event === 'SIGNED_OUT') {
          setAuthUser(null)
          setOrganizerProfile(null)
        }
      }
    )

    return () => {
      isMounted = false
      if (authListener?.subscription) {
        authListener.subscription.unsubscribe()
      }
    }
  }, [])

  // 2. Fetch Public Events for Catalog
  useEffect(() => {
    let isMounted = true

    fetchLiveEvents()
      .then((result) => {
        if (!isMounted) return
        if (result.error) {
          setPublicErrorMessage(result.error)
          setPublicEvents([])
        } else {
          setPublicEvents(result.events || [])
          setPublicErrorMessage(null)
        }
      })
      .catch((err) => {
        if (!isMounted) return
        setPublicErrorMessage(err.message || 'Failed to connect to the database')
        setPublicEvents([])
      })
      .finally(() => {
        if (isMounted) {
          setIsLoadingPublicEvents(false)
        }
      })

    return () => {
      isMounted = false
    }
  }, [publicReloadTrigger])

  const handleRetryPublic = () => {
    setIsLoadingPublicEvents(true)
    setPublicErrorMessage(null)
    setPublicReloadTrigger((prev) => prev + 1)
  }

  // 3. Handle Sign In Success
  const handleSignInSuccess = async (user) => {
    setAuthUser(user)
    setIsAuthChecking(true)
    const profile = await fetchOrganizerProfile(user.id)
    setOrganizerProfile(profile)
    setIsAuthChecking(false)
    navigateToDashboard()
  }

  // 4. Handle Sign Out
  const handleSignOut = async () => {
    await signOutUser()
    setAuthUser(null)
    setOrganizerProfile(null)
    navigateToListing()
  }

  // Current editing event: set directly when clicking Edit, or fetched by ID
  const [selectedEditEvent, setSelectedEditEvent] = useState(null)
  const [fetchedEditEvent, setFetchedEditEvent] = useState(null)

  useEffect(() => {
    let isMounted = true

    if (route === 'event-edit' && selectedEventId && !selectedEditEvent) {
      if (organizerProfile?.groups && organizerProfile.groups.length > 0) {
        const managedIds = organizerProfile.groups.map((g) => g.id)
        fetchOrganizerDashboardEvents(managedIds)
          .then((result) => {
            if (!isMounted) return
            if (result.events) {
              const matched = result.events.find(
                (e) => e.uuid === selectedEventId || e.slug === selectedEventId || e.id === selectedEventId
              )
              setFetchedEditEvent(matched || null)
            }
          })
          .catch(() => {
            // ignore
          })
      }
    }

    return () => {
      isMounted = false
    }
  }, [route, selectedEventId, selectedEditEvent, organizerProfile])

  // Resolve active event for editing
  const editingEvent =
    selectedEditEvent ||
    publicEvents.find(
      (e) => e.uuid === selectedEventId || e.slug === selectedEventId || e.id === selectedEventId
    ) ||
    fetchedEditEvent

  // Find the selected event for public EventDetail
  const selectedPublicEvent = selectedEventId
    ? publicEvents.find(
        (e) => e.id === selectedEventId || e.slug === selectedEventId || e.uuid === selectedEventId
      )
    : null

  // Route protection redirects
  if (!isAuthChecking) {
    if ((route === 'dashboard' || route === 'event-new' || route === 'event-edit' || route === 'admin') && !authUser) {
      // Unauthenticated access to dashboard/admin redirects to login
      navigateToLogin()
      return null
    }

    if (route === 'login' && authUser) {
      // Already authenticated user visiting login redirects to dashboard
      navigateToDashboard()
      return null
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#FFF8F0] text-[#383943] antialiased overflow-x-hidden">
      {/* Top Navigation Bar */}
      <Header
        user={authUser}
        profile={organizerProfile}
        onLogoClick={navigateToListing}
        onOrganizerClick={navigateToLogin}
        onDashboardClick={navigateToDashboard}
        onAdminPanelClick={navigateToAdmin}
        onSignOut={handleSignOut}
      />

      {/* Main Content Area */}
      <main className="flex-1 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-6 sm:py-8 overflow-x-hidden">
        {/* Loading state for auth session check on refresh */}
        {isAuthChecking && (route === 'dashboard' || route === 'event-new' || route === 'event-edit' || route === 'admin') ? (
          <div className="space-y-6 max-w-4xl mx-auto py-12 animate-pulse">
            <div className="h-32 rounded-3xl bg-slate-200"></div>
            <div className="h-40 rounded-2xl bg-slate-200"></div>
          </div>
        ) : route === 'login' ? (
          <LoginPage
            onSignInSuccess={handleSignInSuccess}
            onForgotPassword={navigateToResetPassword}
            onBackToEvents={navigateToListing}
          />
        ) : route === 'reset-password' ? (
          <ResetPasswordPage
            onBackToLogin={navigateToLogin}
            onBackToEvents={navigateToListing}
          />
        ) : route === 'dashboard' ? (
          <OrganizerDashboard
            user={authUser}
            profile={organizerProfile}
            onCreateEvent={navigateToNewEvent}
            onEditEvent={(ev) => {
              setSelectedEditEvent(ev)
              navigateToEditEvent(ev.uuid)
            }}
            onAdminPanelClick={navigateToAdmin}
            onSignOut={handleSignOut}
            onBackToEvents={navigateToListing}
          />
        ) : route === 'admin' ? (
          <CollegeAdminPanel
            user={authUser}
            profile={organizerProfile}
            onBackToDashboard={navigateToDashboard}
            onBackToEvents={navigateToListing}
            onSignOut={handleSignOut}
          />
        ) : route === 'event-new' ? (
          <EventForm
            event={null}
            authorizedGroups={organizerProfile?.groups || []}
            organizationId={organizerProfile?.organizationId}
            onRefreshProfile={async () => {
              if (authUser?.id) {
                const fresh = await fetchOrganizerProfile(authUser.id)
                setOrganizerProfile(fresh)
                return fresh
              }
              return null
            }}
            onSaveSuccess={() => {
              setPublicReloadTrigger((p) => p + 1)
              navigateToDashboard()
            }}
            onCancel={navigateToDashboard}
          />
        ) : route === 'event-edit' ? (
          <EventForm
            event={editingEvent}
            authorizedGroups={organizerProfile?.groups || []}
            organizationId={organizerProfile?.organizationId}
            onRefreshProfile={async () => {
              if (authUser?.id) {
                const fresh = await fetchOrganizerProfile(authUser.id)
                setOrganizerProfile(fresh)
                return fresh
              }
              return null
            }}
            onSaveSuccess={() => {
              setPublicReloadTrigger((p) => p + 1)
              navigateToDashboard()
            }}
            onCancel={navigateToDashboard}
          />
        ) : publicErrorMessage ? (
          <div className="rounded-2xl border border-[#E8E1D8] bg-white p-8 sm:p-12 text-center shadow-xs max-w-lg mx-auto my-12">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-xl bg-rose-50 text-rose-600 border border-rose-200">
              <svg className="h-7 w-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <h2 className="text-xl font-black text-[#17181D] uppercase tracking-tight">Database Connection Error</h2>
            <p className="mt-2 text-xs sm:text-sm text-[#666A75]">
              Could not load events from the campus database.
            </p>
            <div className="mt-4 rounded-lg bg-[#FFF8F0] border border-[#E8E1D8] p-3 text-xs font-mono text-[#17181D] text-left overflow-x-auto">
              {publicErrorMessage}
            </div>
            <div className="mt-6 flex justify-center">
              <button
                onClick={handleRetryPublic}
                className="inline-flex items-center gap-2 rounded-xl bg-[#315BFF] hover:bg-[#2446D8] px-5 py-2.5 text-xs font-bold text-white shadow-xs transition-all cursor-pointer"
              >
                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
                Retry Connection
              </button>
            </div>
          </div>
        ) : isLoadingPublicEvents ? (
          <div className="space-y-6 pb-12 animate-pulse">
            <div className="h-44 rounded-2xl bg-[#E8E1D8]/60"></div>
            <div className="h-10 w-64 rounded-lg bg-[#E8E1D8]/60"></div>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              <div className="h-80 rounded-2xl bg-[#E8E1D8]/60"></div>
              <div className="h-80 rounded-2xl bg-[#E8E1D8]/60"></div>
              <div className="h-80 rounded-2xl bg-[#E8E1D8]/60"></div>
            </div>
          </div>
        ) : route === 'style-preview' ? (
          <StylePreviewPage onBack={navigateToListing} />
        ) : route === 'event' ? (
          <EventDetail
            event={selectedPublicEvent}
            onBack={navigateToListing}
          />
        ) : (
          <EventList
            events={publicEvents}
            onSelectEvent={navigateToEvent}
          />
        )}
      </main>

      {/* Footer */}
      <Footer />
    </div>
  )
}
