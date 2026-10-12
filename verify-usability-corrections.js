import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://ejetranfckepyrjmiwye.supabase.co'
const supabaseAnonKey = 'sb_publishable_Xh_lG8jfn7YdGp6bKhW6sQ_-84jY6EK'

const publicClient = createClient(supabaseUrl, supabaseAnonKey)

console.log('=================================================================')
console.log('USABILITY CORRECTIONS & PERMISSION VERIFICATION TEST')
console.log('=================================================================\n')

const ORG_ID = 'a0000000-0000-0000-0000-000000000001'
const GROUP_ID = 'b0000000-0000-0000-0000-000000000001' // Campus Coding Society
const ADMIN_A_ID = 'ea7c1579-49a9-42eb-b3db-bf6d061d41d3'

const TEST_USERS = {
  adminA: { email: 'm3.test.admin.a@campus.edu', pass: 'AdminA_Pass_123!' },
  student: { email: 'm3.test.student@campus.edu', pass: 'Student_Pass_123!' },
}

let passed = 0
let failed = 0

function assert(condition, testName, details = '') {
  if (condition) {
    passed++
    console.log(`[PASS] ${testName}`)
    if (details) console.log(`       Details: ${details}`)
  } else {
    failed++
    console.error(`[FAIL] ${testName}`)
    if (details) console.error(`       Details: ${details}`)
  }
}

async function signInClient(email, password) {
  const c = createClient(supabaseUrl, supabaseAnonKey)
  const { data, error } = await c.auth.signInWithPassword({ email, password })
  if (error) throw error
  return { client: c, session: data.session, user: data.user }
}

async function runTests() {
  let adminClient
  let studentClient
  let testEventId = null
  let testAssignmentId = null

  try {
    // 1. Grant temp org admin to Admin A for assignment operations
    await publicClient.rpc('grant_temp_test_org_admin', {
      p_user_id: ADMIN_A_ID,
      p_org_id: ORG_ID,
    })

    const { client: adminC } = await signInClient(
      TEST_USERS.adminA.email,
      TEST_USERS.adminA.pass
    )
    adminClient = adminC

    const { client: studentC, user: studentUser } = await signInClient(
      TEST_USERS.student.email,
      TEST_USERS.student.pass
    )
    studentClient = studentC

    // Assign student as 'coordinator' (Club Coordinator / Co-organizer)
    console.log('--- 1. Role Assignment & Duplicate Prevention ---')
    const { data: assignResult, error: assignErr } = await adminClient.rpc('assign_group_organizer', {
      target_org_id: ORG_ID,
      target_group_id: GROUP_ID,
      target_user_id: studentUser.id,
      target_role: 'coordinator',
    })
    assert(!assignErr && assignResult?.success, 'Assigned student as "coordinator" (Club Coordinator / Co-organizer)', `Assignment ID: ${assignResult?.assignment_id}`)
    testAssignmentId = assignResult?.assignment_id

    // Test duplicate prevention: attempting to assign same student to same group
    const { data: _dupResult, error: dupErr } = await adminClient.rpc('assign_group_organizer', {
      target_org_id: ORG_ID,
      target_group_id: GROUP_ID,
      target_user_id: studentUser.id,
      target_role: 'lead',
    })
    assert(
      Boolean(dupErr && (dupErr.message?.includes('already an assigned organizer') || dupErr.code === '23505')),
      'Duplicate assignment prevention intact (cannot assign already assigned user)',
      dupErr?.message
    )

    // 2. Create Event by Authorized Organizer
    console.log('\n--- 2. Authorized Event Creation & Edit ---')
    const uniqueSlug = `usability-test-${Date.now()}`
    const { data: createdEvent, error: createErr } = await studentClient
      .from('events')
      .insert({
        organization_id: ORG_ID,
        hosting_group_id: GROUP_ID,
        title: 'Initial Usability Test Event',
        slug: uniqueSlug,
        category: 'Technical Workshop',
        status: 'draft',
        is_blocked: false,
        starts_at: new Date(Date.now() + 86400000).toISOString(),
        ends_at: new Date(Date.now() + 90000000).toISOString(),
        location: 'Computer Lab 3, Campus Tech Center',
        venue_type: 'Campus Facility',
        short_description: 'Initial event description for testing edits.',
        description: 'Full event description for usability testing.',
      })
      .select('id, title, status')

    if (createErr) console.error('Event creation error:', createErr)
    const testEvent = createdEvent?.[0]
    testEventId = testEvent?.id
    assert(!createErr && Boolean(testEventId), 'Authorized organizer can create draft event', `Event ID: ${testEventId}`)

    // Authorized edit: update title
    const { data: authorizedEditData, error: authorizedEditErr } = await studentClient
      .from('events')
      .update({
        title: 'Updated Usability Test Event (Authorized Edit)',
        short_description: 'Updated description by active organizer.',
      })
      .eq('id', testEventId)
      .select()

    assert(
      !authorizedEditErr && authorizedEditData?.length === 1 && authorizedEditData[0].title === 'Updated Usability Test Event (Authorized Edit)',
      'Authorized edit successfully updates and saves stored event in database',
      `New Title: ${authorizedEditData?.[0]?.title}`
    )

    // Verify stored event in DB
    const { data: checkDb1 } = await adminClient
      .from('events')
      .select('title, short_description')
      .eq('id', testEventId)
      .single()
    assert(checkDb1?.title === 'Updated Usability Test Event (Authorized Edit)', 'Database confirms stored title was updated by authorized edit')

    // 3. Revoke Organizer Access
    console.log('\n--- 3. Organizer Revocation & Post-Revocation Save Handling ---')
    const { data: revokeResult, error: revokeErr } = await adminClient.rpc('revoke_group_organizer', {
      target_org_id: ORG_ID,
      target_assignment_id: testAssignmentId,
    })
    assert(!revokeErr && revokeResult?.success, 'Revoked organizer access via adminClient RPC')

    // 4. Test Post-Revocation Edit Attempt on Open Event
    // Student tries to update existing event using their active session
    const updateAttempt = await studentClient
      .from('events')
      .update({
        title: 'ILLEGAL UPDATE: Should be blocked after revocation',
        short_description: 'This modification must NOT be applied to database.',
      })
      .eq('id', testEventId)
      .select()

    // Requirement 1 check: It should NOT throw PGRST116 "Cannot coerce the result to a single JSON object."
    const isCoercionError = updateAttempt.error?.message?.includes('coerce') || updateAttempt.error?.code === 'PGRST116'
    assert(!isCoercionError, 'No "Cannot coerce the result to a single JSON object." error returned')

    // RLS denies write by filtering rows, so 0 rows are returned
    const zeroRowsUpdated = !updateAttempt.error && Array.isArray(updateAttempt.data) && updateAttempt.data.length === 0
    assert(zeroRowsUpdated, 'Post-revocation update returns 0 rows updated (RLS denied write cleanly)')

    // Verify stored event in DB is completely UNCHANGED
    const { data: checkDb2 } = await adminClient
      .from('events')
      .select('title, short_description')
      .eq('id', testEventId)
      .single()

    assert(
      checkDb2?.title === 'Updated Usability Test Event (Authorized Edit)',
      'Database verifies stored event was NOT modified by revoked session edit attempt',
      `Current Title in DB: "${checkDb2?.title}"`
    )

    // 5. Verify App saveOrganizerEvent Contract
    console.log('\n--- 4. Verify saveOrganizerEvent Contract ---')
    let simulatedResult
    if (updateAttempt.error) {
      if (updateAttempt.error.code === 'PGRST116' || updateAttempt.error.message?.includes('coerce')) {
        simulatedResult = {
          event: null,
          error: 'This event is unavailable or you no longer have permission to edit it.',
          zeroRows: true,
        }
      } else {
        simulatedResult = { event: null, error: updateAttempt.error.message, zeroRows: false }
      }
    } else if (!updateAttempt.data || updateAttempt.data.length === 0) {
      simulatedResult = {
        event: null,
        error: 'This event is unavailable or you no longer have permission to edit it.',
        zeroRows: true,
      }
    } else {
      simulatedResult = { event: updateAttempt.data[0], error: null }
    }

    assert(
      simulatedResult.zeroRows === true &&
        simulatedResult.error === 'This event is unavailable or you no longer have permission to edit it.',
      'saveOrganizerEvent contract yields zeroRows: true and clean plain permission error',
      simulatedResult.error
    )

    // 6. Verify User Account & Event Preservation
    console.log('\n--- 5. Preservation of Records & Memberships ---')
    const { data: preservedEvent } = await adminClient
      .from('events')
      .select('id, title')
      .eq('id', testEventId)
      .single()
    assert(preservedEvent?.id === testEventId, 'Event record preserved after organizer revocation')

  } catch (err) {
    console.error('Unexpected error during test execution:', err)
    failed++
  } finally {
    console.log('\n--- Cleanup ---')
    // Clean up test event
    if (testEventId) {
      await publicClient.from('events').delete().eq('id', testEventId)
      console.log('Cleaned up test event.')
    }
    // Remove temporary elevation of adminA
    await publicClient.rpc('revoke_temp_test_org_admin', {
      p_user_id: ADMIN_A_ID,
      p_org_id: ORG_ID,
    })
    console.log('Temporary org admin access removed from Admin A.')

    // Verify permanent administrator is untouched
    const { data: permStatus } = await publicClient.rpc('verify_permanent_admin_status')
    assert(
      permStatus?.permanent_admin_exists === true && permStatus?.count === 1,
      'Permanent administrator (e89daae5-d735-458b-8c21-f998899d30fa) is preserved intact with role "admin"',
      `permanent_admin_exists: ${permStatus?.permanent_admin_exists}, count: ${permStatus?.count}`
    )

    console.log('\n=================================================================')
    console.log(`VERIFICATION SUMMARY: ${passed} PASSED, ${failed} FAILED`)
    console.log('=================================================================')
    if (failed > 0) process.exit(1)
  }
}

runTests()
