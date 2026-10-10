import React from 'react'
import { useRouter } from './utils/useRouter'
import { DEMO_EVENTS } from './data/events'
import { Header } from './components/Header'
import { EventList } from './components/EventList'
import { EventDetail } from './components/EventDetail'
import { Footer } from './components/Footer'

export default function App() {
  const { selectedEventId, navigateToEvent, navigateToListing } = useRouter()

  // Find the selected event if an event ID is in the route
  const selectedEvent = selectedEventId
    ? DEMO_EVENTS.find((e) => e.id === selectedEventId)
    : null

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-800 antialiased">
      {/* Top Navigation Bar */}
      <Header onLogoClick={navigateToListing} />

      {/* Main Content Area */}
      <main className="flex-1 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {selectedEventId ? (
          <EventDetail
            event={selectedEvent}
            onBack={navigateToListing}
          />
        ) : (
          <EventList onSelectEvent={navigateToEvent} />
        )}
      </main>

      {/* Footer */}
      <Footer />
    </div>
  )
}
