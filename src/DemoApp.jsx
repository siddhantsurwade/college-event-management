import { Header } from './components/Header'
import { EventList } from './components/EventList'
import { EventDetail } from './components/EventDetail'
import { DEMO_EVENTS } from './data/events'
import { useRouter } from './utils/useRouter'

// Fixed sample dates are local to the campus, regardless of the visitor's time zone.
const events = DEMO_EVENTS.map(event => ({
  ...event,
  isoDate: event.isoDate + '+05:30',
  registrationUrl: null,
}))

export default function DemoApp() {
  const { route, selectedEventId, navigateToListing, navigateToEvent } = useRouter()
  const detail = route === 'event'
  const selected = events.find(event => event.id === selectedEventId)

  return (
    <div className="min-h-screen bg-[#FFF8F0] text-[#383943] antialiased">
      <Header demo onLogoClick={navigateToListing} />
      <main className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        {/* Retain the student's search and category when they return from a detail page. */}
        <div hidden={detail}>
          <EventList demo events={events} onSelectEvent={navigateToEvent} />
        </div>
        {detail && <EventDetail key={selectedEventId} demo event={selected} onBack={navigateToListing} />}
      </main>
    </div>
  )
}
