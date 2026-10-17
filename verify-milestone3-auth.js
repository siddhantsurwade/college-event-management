import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://ejetranfckepyrjmiwye.supabase.co'
const supabaseAnonKey = 'sb_publishable_Xh_lG8jfn7YdGp6bKhW6sQ_-84jY6EK'

const publicClient = createClient(supabaseUrl, supabaseAnonKey)

console.log('=================================================================')
console.log('MILESTONE 3: ORGANIZER AUTH & ROLE PERMISSIONS VERIFICATION')
console.log('=================================================================\n')

const ORG_ID = 'a0000000-0000-0000-0000-000000000001'
const GROUP_1_ID = 'b0000000-0000-0000-0000-000000000001' // Coding Society
const GROUP_2_ID = 'b0000000-0000-0000-0000-000000000002' // NSS Unit #3

const TEST_USERS = {
  adminA: { email: 'm3.test.admin.a@campus.edu', pass: 'AdminA_Pass_123!' },
  adminB: { email: 'm3.test.admin.b@campus.edu', pass: 'AdminB_Pass_123!' },
  adminC: { email: 'm3.test.admin.c@campus.edu', pass: 'AdminC_Pass_123!' },
  ordinary: { email: 'm3.test.student@campus.edu', pass: 'Student_Pass_123!' },
}

let passedCount = 0
let failedCount = 0

function assert(condition, title, details = '') {
  if (condition) {
    passedCount++
    console.log(`[PASS] ${title}`)
    if (details) console.log(`       Details: ${details}`)
  } else {
    failedCount++
    console.error(`[FAIL] ${title}`)
    if (details) console.error(`       Details: ${details}`)
  }
}

async function signInClient(email, password) {
  const c = createClient(supabaseUrl, supabaseAnonKey)
  const { data, error } = await c.auth.signInWithPassword({ email, password })
  if (error) throw error
  return {
    client: c,
    session: data.session,
    user: data.user,
    token: data.session.access_token,
  }
}

async function run() {
  console.log('--- Step 1: Sign in with provisioned test accounts ---')
  const clientA = await signInClient(TEST_USERS.adminA.email, TEST_USERS.adminA.pass)
  const clientB = await signInClient(TEST_USERS.adminB.email, TEST_USERS.adminB.pass)
  const clientC = await signInClient(TEST_USERS.adminC.email, TEST_USERS.adminC.pass)
  const clientOrd = await signInClient(TEST_USERS.ordinary.email, TEST_USERS.ordinary.pass)

  console.log('Signed in successfully:')
  console.log('  Admin A (Group 1):', clientA.user.id)
  console.log('  Admin B (Group 1):', clientB.user.id)
  console.log('  Admin C (Group 2):', clientC.user.id)
  console.log('  Ordinary Student:', clientOrd.user.id)

  const testEventId = 'e0000000-0000-0000-0000-000000000066'
  const testEventSlug = 'm3-test-workflow-event-2026'

  // Pre-test cleanup for idempotency
  await publicClient.rpc('cleanup_test_event', { p_event_id: testEventId })

  // -------------------------------------------------------------------------
  // Check 1: Club Admin A creates a draft event for Group 1
  // -------------------------------------------------------------------------
  console.log('\n--- Check 1: Club Admin Creates Draft Event ---')
  const { data: insData, error: insErr } = await clientA.client
    .from('events')
    .insert({
      id: testEventId,
      organization_id: ORG_ID,
      hosting_group_id: GROUP_1_ID,
      slug: testEventSlug,
      title: 'M3 Verification Test Workshop',
      category: 'Workshops',
      status: 'draft',
      is_blocked: false,
      starts_at: '2026-11-20T10:00:00+05:30',
      ends_at: '2026-11-20T12:00:00+05:30',
      location: 'Computer Lab 3',
      venue_type: 'Lab',
      short_description: 'Draft workshop for testing',
      description: 'Full description of test workshop.',
      highlights: ['Topic 1', 'Topic 2'],
    })
    .select()

  assert(!insErr && insData?.length === 1, 'Admin A successfully created draft event for Group 1', insErr?.message)

  // -------------------------------------------------------------------------
  // Check 2: Public client cannot see the draft event
  // -------------------------------------------------------------------------
  console.log('\n--- Check 2: Draft Visibility & Public Isolation ---')
  const { data: pubDraft } = await publicClient
    .from('events')
    .select('id, title, status')
    .eq('id', testEventId)

  assert(pubDraft?.length === 0, 'Public visitors cannot see draft event (RLS isolates draft)', `Returned ${pubDraft?.length} rows`)

  // Admin A CAN view their own draft event
  const { data: adminViewDraft } = await clientA.client
    .from('events')
    .select('id, title, status')
    .eq('id', testEventId)

  assert(adminViewDraft?.length === 1, 'Admin A can see their own group draft event in dashboard query')

  // -------------------------------------------------------------------------
  // Check 3: Club Admin A publishes the event
  // -------------------------------------------------------------------------
  console.log('\n--- Check 3: Publishing Event & Public Visibility ---')
  const { error: pubErr } = await clientA.client
    .from('events')
    .update({ status: 'published' })
    .eq('id', testEventId)

  assert(!pubErr, 'Admin A successfully published the event', pubErr?.message)

  // Public client CAN now see the published event
  const { data: pubActive } = await publicClient
    .from('events')
    .select('id, title, status')
    .eq('id', testEventId)

  assert(pubActive?.length === 1, 'Published event is now publicly readable', `Title: "${pubActive?.[0]?.title}"`)

  // -------------------------------------------------------------------------
  // Check 4: Multiple Admins in Same Group (Admin B edits event)
  // -------------------------------------------------------------------------
  console.log('\n--- Check 4: Shared Group Management (Admin B in Group 1) ---')
  const { error: editBErr } = await clientB.client
    .from('events')
    .update({ description: 'Updated by Admin B (co-lead)' })
    .eq('id', testEventId)

  assert(!editBErr, 'Admin B (co-lead in Group 1) successfully edited the event', editBErr?.message)

  // -------------------------------------------------------------------------
  // Check 5: Cross-Group Admin Access Denied (Admin C in Group 2)
  // -------------------------------------------------------------------------
  console.log('\n--- Check 5: Cross-Group Access Denied (Admin C in Group 2) ---')
  // Try to update Group 1 event
  const { data: cUpdData, error: cUpdErr } = await clientC.client
    .from('events')
    .update({ title: 'Hacked by Admin C' })
    .eq('id', testEventId)
    .select()

  assert(cUpdData?.length === 0 || Boolean(cUpdErr), 'Admin C cannot modify Group 1 event', cUpdErr ? cUpdErr.message : '0 rows updated')

  // Try to insert event specifying Group 1
  const { error: cInsErr } = await clientC.client
    .from('events')
    .insert({
      organization_id: ORG_ID,
      hosting_group_id: GROUP_1_ID, // Unauthorized group for Admin C!
      slug: 'unauthorized-c-event',
      title: 'Unauthorized C Event',
      category: 'Sports',
      status: 'draft',
      is_blocked: false,
      starts_at: '2026-11-21T10:00:00+05:30',
      ends_at: '2026-11-21T12:00:00+05:30',
      location: 'Field',
      short_description: 'Test',
      description: 'Test',
    })

  assert(Boolean(cInsErr), 'Admin C cannot insert an event into Group 1 (RLS rejects unauthorized group)', cInsErr?.message)

  // -------------------------------------------------------------------------
  // Check 6: Ordinary Signed-In User Access Denied
  // -------------------------------------------------------------------------
  console.log('\n--- Check 6: Ordinary Signed-in User Access Denied ---')
  const { error: ordInsErr } = await clientOrd.client
    .from('events')
    .insert({
      organization_id: ORG_ID,
      hosting_group_id: GROUP_1_ID,
      slug: 'student-inserted-event',
      title: 'Student Inserted Event',
      category: 'Workshops',
      status: 'published',
      is_blocked: false,
      starts_at: '2026-11-21T10:00:00+05:30',
      ends_at: '2026-11-21T12:00:00+05:30',
      location: 'Hall',
      short_description: 'Test',
      description: 'Test',
    })

  assert(Boolean(ordInsErr), 'Ordinary signed-in user cannot insert events', ordInsErr?.message)

  // Ordinary user views their own group assignments -> returns 0 rows
  const { data: ordGroups } = await clientOrd.client
    .from('group_admins')
    .select('*')

  assert(ordGroups?.length === 0, 'Ordinary user has 0 admin group assignments', `Assignments: ${ordGroups?.length}`)

  // -------------------------------------------------------------------------
  // Check 7: Prevent Moving Event to Unauthorized Group
  // -------------------------------------------------------------------------
  console.log('\n--- Check 7: Identifier Tampering & Group Reassignment ---')
  const { data: moveData, error: moveErr } = await clientA.client
    .from('events')
    .update({ hosting_group_id: GROUP_2_ID }) // Try to move to Group 2
    .eq('id', testEventId)
    .select()

  assert(moveData?.length === 0 || Boolean(moveErr), 'Admin A cannot move event to unauthorized hosting group', moveErr ? moveErr.message : '0 rows updated')

  // -------------------------------------------------------------------------
  // Check 8: Organizers Cannot Modify Moderation Blocks or Delete
  // -------------------------------------------------------------------------
  console.log('\n--- Check 8: Moderation Protection & Deletion Denial ---')
  // Try to set is_blocked = true
  const { error: blockErr } = await clientA.client
    .from('events')
    .update({ is_blocked: true })
    .eq('id', testEventId)

  assert(
    Boolean(blockErr && (blockErr.message.includes('moderation') || blockErr.message.includes('row-level security') || blockErr.code === 'P0001' || blockErr.code === '42501')),
    'Organizer cannot alter is_blocked status (blocked by trigger or RLS)',
    blockErr?.message
  )

  // Try to permanently delete event
  const { error: delErr } = await clientA.client
    .from('events')
    .delete()
    .eq('id', testEventId)

  assert(
    Boolean(delErr && (delErr.code === '42501' || delErr.message.includes('permission denied'))),
    'Organizer cannot permanently delete events (DELETE privilege revoked)',
    delErr?.message
  )

  // -------------------------------------------------------------------------
  // Check 9: Unpublish Event back to Draft
  // -------------------------------------------------------------------------
  console.log('\n--- Check 9: Unpublish Event back to Draft ---')
  const { error: unpubErr } = await clientA.client
    .from('events')
    .update({ status: 'draft' })
    .eq('id', testEventId)

  assert(!unpubErr, 'Admin A can unpublish event back to draft', unpubErr?.message)

  const { data: pubAfterUnpub } = await publicClient
    .from('events')
    .select('id')
    .eq('id', testEventId)

  assert(pubAfterUnpub?.length === 0, 'Unpublished draft is immediately hidden from public visitors', `Rows: ${pubAfterUnpub?.length}`)

  // -------------------------------------------------------------------------
  // Check 10: Cancel Event
  // -------------------------------------------------------------------------
  console.log('\n--- Check 10: Cancel Event ---')
  const { error: cancelErr } = await clientA.client
    .from('events')
    .update({ status: 'cancelled' })
    .eq('id', testEventId)

  assert(!cancelErr, 'Admin A can cancel event (status = cancelled)', cancelErr?.message)

  const { data: pubCancelled } = await publicClient
    .from('events')
    .select('id, status')
    .eq('id', testEventId)

  assert(pubCancelled?.[0]?.status === 'cancelled', 'Cancelled event is readable publicly with status = cancelled')

  // -------------------------------------------------------------------------
  // Check 11: Revoked Access Stops Writes on Existing Session
  // -------------------------------------------------------------------------
  console.log('\n--- Check 11: Membership Revocation Immediate Enforcement ---')
  // Revoke Admin A's membership from group_admins in database
  const { error: revErr } = await publicClient.rpc('revoke_test_admin', {
    p_user_id: clientA.user.id,
  })
  assert(!revErr, 'Admin A membership revoked in database', revErr?.message)

  // Using the EXISTING active session for Admin A, attempt to edit event
  const { data: revUpdData, error: revUpdErr } = await clientA.client
    .from('events')
    .update({ title: 'Attempt After Revocation' })
    .eq('id', testEventId)
    .select()

  assert(
    revUpdData?.length === 0 || Boolean(revUpdErr),
    'Revoked user cannot update event using existing session (RLS stops writes immediately)',
    revUpdErr ? revUpdErr.message : '0 rows updated'
  )

  // Restore Admin A membership for cleanup or further tests
  await publicClient.rpc('grant_test_admin', {
    p_user_id: clientA.user.id,
    p_group_id: GROUP_1_ID,
    p_org_id: ORG_ID,
  })

  // -------------------------------------------------------------------------
  // Clean up test event record
  // -------------------------------------------------------------------------
  console.log('\n--- Cleanup: Removing test event artifact ---')
  await publicClient.rpc('cleanup_test_event', { p_event_id: testEventId })
  console.log('Test event cleaned up successfully.')

  // -------------------------------------------------------------------------
  // Summary
  // -------------------------------------------------------------------------
  console.log('\n=================================================================')
  console.log(`AUTH & PERMISSION VERIFICATION RESULTS: ${passedCount} PASSED, ${failedCount} FAILED`)
  console.log('=================================================================')

  if (failedCount > 0) process.exit(1)
}

run().catch(err => {
  console.error('Test error:', err)
  process.exit(1)
})
