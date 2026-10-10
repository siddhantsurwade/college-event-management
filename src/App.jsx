import React, { useState, useEffect } from 'react'
import { useRouter } from './utils/useRouter'
import { fetchLiveEvents } from './lib/supabase'
import { Header } from './components/Header'
import { EventList } from './components/EventList'
import { EventDetail } from './components/EventDetail'
import { Footer } from './components/Footer'

export default function App() {
  const { selectedEventId, navigateToEvent, navigateToListing } = useRouter()
  const [events, setEvents] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState(null)
  const [reloadTrigger, setReloadTrigger] = useState(0)

  useEffect(() => {
    let isMounted = true

    fetchLiveEvents()
      .then((result) => {
        if (!isMounted) return
        if (result.error) {
          setErrorMessage(result.error)
          setEvents([])
        } else {
          setEvents(result.events || [])
          setErrorMessage(null)
        }
      })
      .catch((err) => {
        if (!isMounted) return
        setErrorMessage(err.message || 'Failed to connect to the database')
        setEvents([])
      })
      .finally(() => {
        if (isMounted) {
          setIsLoading(false)
        }
      })

    return () => {
      isMounted = false
    }
  }, [reloadTrigger])

  const handleRetry = () => {
    setIsLoading(true)
    setErrorMessage(null)
    setReloadTrigger((prev) => prev + 1)
  }

  // Find the selected event if an event ID or slug is in the route
  const selectedEvent = selectedEventId
    ? events.find((e) => e.id === selectedEventId || e.slug === selectedEventId || e.uuid === selectedEventId)
    : null

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-800 antialiased">
      {/* Top Navigation Bar */}
      <Header onLogoClick={navigateToListing} />

      {/* Main Content Area */}
      <main className="flex-1 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {errorMessage ? (
          <div className="rounded-3xl border border-rose-200 bg-white p-8 sm:p-12 text-center shadow-xs max-w-lg mx-auto my-12">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
              <svg className="h-8 w-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <h2 className="text-xl font-bold text-slate-900">Database Connection Error</h2>
            <p className="mt-2 text-sm text-slate-600">
              Could not load events from the campus database.
            </p>
            <div className="mt-4 rounded-xl bg-slate-50 border border-slate-200 p-3 text-xs font-mono text-slate-700 text-left overflow-x-auto">
              {errorMessage}
            </div>
            <div className="mt-6 flex justify-center">
              <button
                onClick={handleRetry}
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 transition-all cursor-pointer"
              >
                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
                Retry Connection
              </button>
            </div>
          </div>
        ) : isLoading ? (
          <div className="space-y-8 pb-12 animate-pulse">
            <div className="h-48 rounded-3xl bg-slate-200"></div>
            <div className="h-10 w-64 rounded-xl bg-slate-200"></div>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              <div className="h-72 rounded-2xl bg-slate-200"></div>
              <div className="h-72 rounded-2xl bg-slate-200"></div>
              <div className="h-72 rounded-2xl bg-slate-200"></div>
            </div>
          </div>
        ) : selectedEventId ? (
          <EventDetail
            event={selectedEvent}
            onBack={navigateToListing}
          />
        ) : (
          <EventList
            events={events}
            onSelectEvent={navigateToEvent}
          />
        )}
      </main>

      {/* Footer */}
      <Footer />
    </div>
  )
}
