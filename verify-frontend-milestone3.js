import {
  signInWithEmail,
  signOutUser,
  fetchOrganizerProfile,
  fetchOrganizerDashboardEvents,
  saveOrganizerEvent,
  unpublishEvent,
  cancelEvent,
  publishEvent,
  requestPasswordReset,
  isValidUrl,
  generateEventSlug,
} from './src/lib/supabase.js'
import { isoToIstInput, istInputToIso, formatIstRange } from './src/utils/dateUtils.js'

console.log('=================================================================')
console.log('FRONTEND AUTH & EVENT MANAGEMENT LOGIC VERIFICATION')
console.log('=================================================================\n')

let passed = 0
let failed = 0

function assert(condition, desc, extra = '') {
  if (condition) {
    passed++
    console.log(`[PASS] ${desc}`)
    if (extra) console.log(`       ${extra}`)
  } else {
    failed++
    console.error(`[FAIL] ${desc}`)
    if (extra) console.error(`       ${extra}`)
  }
}

async function testFrontend() {
  // 1. URL validation tests
  console.log('--- 1. Input & URL Validation ---')
  assert(isValidUrl(''), 'Empty registration URL is valid (optional field)')
  assert(isValidUrl('https://unstop.com/o/12345'), 'HTTPS URL is valid')
  assert(isValidUrl('http://campus.edu/events'), 'HTTP URL is valid')
  assert(!isValidUrl('not-a-valid-url'), 'Invalid string rejected as URL')
  assert(!isValidUrl('javascript:alert(1)'), 'Dangerous scheme rejected as URL')

  // 2. Date formatting & timezone tests (Asia/Kolkata)
  console.log('\n--- 2. Date Handling (Asia/Kolkata) ---')
  const istInput = '2026-11-20T10:00'
  const isoFromInput = istInputToIso(istInput)
  assert(isoFromInput === '2026-11-20T10:00:00+05:30', 'istInputToIso pins offset to +05:30', isoFromInput)

  const roundTrip = isoToIstInput(isoFromInput)
  assert(roundTrip === istInput, 'isoToIstInput round-trips correctly', roundTrip)

  const rangeFormatted = formatIstRange('2026-11-20T10:00:00+05:30', '2026-11-20T12:00:00+05:30')
  assert(rangeFormatted.includes('IST') && rangeFormatted.includes('10:00') && rangeFormatted.includes('12:00'), 'formatIstRange formats IST range', rangeFormatted)

  // 3. Slug generator
  console.log('\n--- 3. Slug Generation ---')
  const slug = generateEventSlug('Practical Machine Learning Workshop 2026!')
  assert(slug.startsWith('practical-machine-learning-workshop-2026') && slug.length > 40, 'Generates clean slug with random suffix', slug)

  // 4. Invalid credentials test
  console.log('\n--- 4. Invalid Login Handling ---')
  const badLogin = await signInWithEmail('nonexistent@campus.edu', 'wrongpassword')
  assert(Boolean(badLogin.error), 'Invalid credentials returns honest error', badLogin.error)
  assert(badLogin.user === null, 'No user object returned on invalid login')

  // 5. Valid login as Admin A
  console.log('\n--- 5. Valid Login as Club Admin A ---')
  const goodLogin = await signInWithEmail('m3.test.admin.a@campus.edu', 'AdminA_Pass_123!')
  assert(Boolean(goodLogin.user && goodLogin.session), 'Admin A sign in succeeds with session', goodLogin.user?.email)

  // 6. Fetch profile for Admin A
  console.log('\n--- 6. Organizer Profile Authorization ---')
  const profileA = await fetchOrganizerProfile(goodLogin.user.id)
  assert(profileA.isAuthorized === true, 'Admin A is marked isAuthorized: true')
  assert(profileA.groups.length >= 1, `Admin A has authorized groups: ${profileA.groups.length}`)
  assert(profileA.groups[0].name === 'Campus Coding Society', `Group name is correct: "${profileA.groups[0]?.name}"`)

  // 7. Fetch dashboard events for Admin A
  console.log('\n--- 7. Dashboard Events Query ---')
  const groupIds = profileA.groups.map(g => g.id)
  const dashEvents = await fetchOrganizerDashboardEvents(groupIds)
  assert(!dashEvents.error, 'Dashboard events query succeeds without error', dashEvents.error)
  assert(dashEvents.events.length > 0, `Fetched ${dashEvents.events.length} events for group`)

  // Check if drafts are present in dashboard events
  const draftEvent = dashEvents.events.find(e => e.status === 'draft')
  assert(Boolean(draftEvent), 'Group draft events are visible in organizer dashboard', draftEvent?.title)

  // 8. Sign out
  console.log('\n--- 8. Sign Out ---')
  const signoutRes = await signOutUser()
  assert(!signoutRes.error, 'Sign out succeeds cleanly')

  // 9. Login as Ordinary Student
  console.log('\n--- 9. Ordinary Student Profile Authorization ---')
  const studentLogin = await signInWithEmail('m3.test.student@campus.edu', 'Student_Pass_123!')
  assert(Boolean(studentLogin.user), 'Ordinary student signs in successfully')
  const studentProfile = await fetchOrganizerProfile(studentLogin.user.id)
  assert(studentProfile.isAuthorized === false, 'Ordinary student profile has isAuthorized: false')
  assert(studentProfile.groups.length === 0, 'Ordinary student has 0 authorized groups')
  await signOutUser()

  // 10. Password Reset Flow
  console.log('\n--- 10. Password Reset Flow ---')
  const resetRes = await requestPasswordReset('m3.test.admin.a@campus.edu')
  const isOk = !resetRes.error || resetRes.error.toLowerCase().includes('rate limit')
  assert(
    isOk,
    'Password reset API responds correctly (link dispatched or handled rate limit)',
    resetRes.error || 'Dispatched successfully'
  )

  console.log('\n=================================================================')
  console.log(`FRONTEND LOGIC VERIFICATION: ${passed} PASSED, ${failed} FAILED`)
  console.log('=================================================================')

  if (failed > 0) process.exit(1)
}

testFrontend().catch(err => {
  console.error('Fatal test error:', err)
  process.exit(1)
})
