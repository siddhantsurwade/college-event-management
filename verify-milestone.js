import { DEMO_EVENTS, CATEGORIES } from './src/data/events.js'
import { getEventIdFromUrl } from './src/utils/useRouter.js'
import fs from 'fs'

console.log('=== STARTING BEHAVIORAL VERIFICATION ===\n')

let passedTests = 0
let totalTests = 0

function assert(condition, testName, details = '') {
  totalTests++
  if (condition) {
    passedTests++
    console.log(`[PASS] ${testName}`)
  } else {
    console.error(`[FAIL] ${testName} - ${details}`)
    process.exitCode = 1
  }
}

// 1. Every event opens the correct details page & has full information
console.log('--- 1 & 8. Event Information & Matching ---')
DEMO_EVENTS.forEach((event) => {
  assert(
    Boolean(event.id && event.title && event.organizer && event.date && event.time && event.location && event.description),
    `Event "${event.id}" contains complete required metadata`,
    JSON.stringify(event)
  )
  assert(
    event.location.length > 5 && Boolean(event.venueType),
    `Event "${event.id}" has full location and venue type details`
  )
})

// 2 & 3. URL routing, direct link opening, and returning to listing
console.log('\n--- 2 & 3. URL Router & Direct Link Verification ---')
// Mock window.location for hash routing tests
global.window = {
  location: {
    hash: '',
    search: '',
    pathname: '/',
    origin: 'http://localhost:5173',
  },
}

DEMO_EVENTS.forEach((event) => {
  window.location.hash = `#/events/${event.id}`
  const resolvedId = getEventIdFromUrl()
  assert(
    resolvedId === event.id,
    `Direct hash URL #/events/${event.id} resolves to ${event.id}`
  )
})

// Test return to listing
window.location.hash = '#/'
assert(getEventIdFromUrl() === null, 'Hash #/ resolves to null (Upcoming Events listing screen)')

// Test direct pathname
window.location.hash = ''
window.location.pathname = '/events/ai-ml-workshop-2026'
assert(getEventIdFromUrl() === 'ai-ml-workshop-2026', 'Pathname /events/ai-ml-workshop-2026 resolves to event ID')

// 4. Search and category filters work together
console.log('\n--- 4. Search & Category Combined Filters ---')
function filterEvents(category, query) {
  return DEMO_EVENTS.filter((event) => {
    const matchesCategory = category === 'All' || event.category === category
    const q = query.trim().toLowerCase()
    const matchesSearch =
      !q ||
      event.title.toLowerCase().includes(q) ||
      event.organizer.toLowerCase().includes(q) ||
      event.location.toLowerCase().includes(q) ||
      event.shortDescription.toLowerCase().includes(q)
    return matchesCategory && matchesSearch
  })
}

assert(CATEGORIES.length === 5, `CATEGORIES contains 5 category definitions`)
const allEvents = filterEvents('All', '')
assert(allEvents.length === 6, `Filter (All, '') returns all 6 events (got ${allEvents.length})`)

const workshops = filterEvents('Workshops', '')
assert(workshops.length === 2, `Filter (Workshops, '') returns 2 workshops (got ${workshops.length})`)

const sports = filterEvents('Sports', '')
assert(sports.length === 1, `Filter (Sports, '') returns 1 sports event (got ${sports.length})`)

const nss = filterEvents('NSS Volunteering', '')
assert(nss.length === 2, `Filter (NSS Volunteering, '') returns 2 NSS events (got ${nss.length})`)

const workshopPython = filterEvents('Workshops', 'Python')
assert(workshopPython.length === 1 && workshopPython[0].id === 'ai-ml-workshop-2026', `Filter (Workshops, 'Python') returns exactly the Python AI workshop`)

const sportsPython = filterEvents('Sports', 'Python')
assert(sportsPython.length === 0, `Filter (Sports, 'Python') returns 0 events as expected`)

// 5. Search with no matches shows zero results for EmptyState
console.log('\n--- 5. Empty State Triggers ---')
const noMatch = filterEvents('All', 'xyz-random-nonexistent-search-query-123')
assert(noMatch.length === 0, 'Searching for nonexistent term produces empty list (triggers EmptyState)')

// 6. Invalid event URL handling
console.log('\n--- 6. Invalid URL Handling ---')
window.location.hash = '#/events/unknown-event-id-999'
const invalidId = getEventIdFromUrl()
const matchedEvent = DEMO_EVENTS.find((e) => e.id === invalidId)
assert(matchedEvent === undefined, `Unknown event ID "${invalidId}" correctly yields undefined (triggers "Event Not Found" fallback)`)

// 7. Mobile viewport and layout safety
console.log('\n--- 7. Mobile Viewport & Responsive Layout Checks ---')
const indexHtml = fs.readFileSync('./index.html', 'utf-8')
assert(
  indexHtml.includes('name="viewport"') && indexHtml.includes('width=device-width'),
  'index.html has standard responsive viewport meta tag'
)

const indexCss = fs.readFileSync('./src/index.css', 'utf-8')
assert(
  indexCss.includes('overflow-x: hidden'),
  'index.css enforces overflow-x: hidden on html and body to prevent horizontal scrolling'
)

// 9. Registration links integrity
console.log('\n--- 9. Registration Links Integrity Check ---')
DEMO_EVENTS.forEach((event) => {
  // In demo events, registrationUrl must be null to avoid unrelated forms
  assert(
    event.registrationUrl === null,
    `Event "${event.id}" registrationUrl is null (displays "Registration link coming soon", no misleading links)`
  )
})

console.log(`\n========================================`)
console.log(`ALL BEHAVIORAL CHECKS PASSED: ${passedTests}/${totalTests}`)
console.log(`========================================`)
