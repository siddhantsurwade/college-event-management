import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://ejetranfckepyrjmiwye.supabase.co'
const supabaseAnonKey = 'sb_publishable_Xh_lG8jfn7YdGp6bKhW6sQ_-84jY6EK'

const publicClient = createClient(supabaseUrl, supabaseAnonKey)

console.log('=================================================================')
console.log('MILESTONE 4: ASSIGN & REVOKE CLUB-ORGANIZER ACCESS VERIFICATION')
console.log('=================================================================\n')

const ORG_ID = 'a0000000-0000-0000-0000-000000000001'
const FAKE_ORG_ID = 'a0000000-0000-0000-0000-999999999999'
const GROUP_1_ID = 'b0000000-0000-0000-0000-000000000001' // Campus Coding Society
const FAKE_GROUP_ID = 'b0000000-0000-0000-0000-999999999999'

const TEST_USERS = {
  adminA: { email: 'm3.test.admin.a@campus.edu', pass: 'AdminA_Pass_123!' },
  adminB: { email: 'm3.test.admin.b@campus.edu', pass: 'AdminB_Pass_123!' },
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
  return {
    client: c,
    session: data.session,
    user: data.user,
  }
}

async function runVerification() {
  try {
    // -------------------------------------------------------------------------
    // Section 1: Public / Anonymous Direct API Denial
    // -------------------------------------------------------------------------
    console.log('--- 1. Anonymous / Public Direct Access Protection ---')

    const { error: anonLookupErr } = await publicClient.rpc('find_confirmed_user_by_exact_email', {
      target_org_id: ORG_ID,
      search_email: TEST_USERS.student.email,
    })
    assert(
      Boolean(anonLookupErr),
      'Anonymous lookup of accounts is blocked by database (requires auth)',
      anonLookupErr?.message
    )

    const { error: anonAssignErr } = await publicClient.rpc('assign_group_organizer', {
      target_org_id: ORG_ID,
      target_group_id: GROUP_1_ID,
      target_user_id: '35f89478-6d41-4430-bf1d-e57658a95f6c',
      target_role: 'lead',
    })
    assert(
      Boolean(anonAssignErr),
      'Anonymous organizer assignment is blocked by database',
      anonAssignErr?.message
    )

    const { error: anonRevokeErr } = await publicClient.rpc('revoke_group_organizer', {
      target_org_id: ORG_ID,
      target_assignment_id: '00000000-0000-0000-0000-000000000000',
    })
    assert(
      Boolean(anonRevokeErr),
      'Anonymous organizer revocation is blocked by database',
      anonRevokeErr?.message
    )

    // Anonymous direct table write on group_admins
    const { error: anonDirectInsertErr } = await publicClient
      .from('group_admins')
      .insert({
        organization_id: ORG_ID,
        hosting_group_id: GROUP_1_ID,
        user_id: '35f89478-6d41-4430-bf1d-e57658a95f6c',
        role: 'lead',
      })
    assert(
      Boolean(anonDirectInsertErr),
      'Anonymous direct INSERT on group_admins table is denied by database RLS',
      anonDirectInsertErr?.message
    )

    // -------------------------------------------------------------------------
    // Section 2: Ordinary Student & Club Organizer Access Denial
    // -------------------------------------------------------------------------
    console.log('\n--- 2. Ordinary User & Club Organizer Self-Assignment Denial ---')

    const studentClient = await signInClient(TEST_USERS.student.email, TEST_USERS.student.pass)
    const organizerClient = await signInClient(TEST_USERS.adminB.email, TEST_USERS.adminB.pass)

    // Ordinary student attempts lookup
    const { error: studentLookupErr } = await studentClient.client.rpc('find_confirmed_user_by_exact_email', {
      target_org_id: ORG_ID,
      search_email: TEST_USERS.adminA.email,
    })
    assert(
      studentLookupErr?.message?.includes('Access denied') || studentLookupErr?.code === '42501',
      'Ordinary student cannot lookup accounts (denied with 42501)',
      studentLookupErr?.message
    )

    // Ordinary student attempts self-assignment
    const { error: studentAssignErr } = await studentClient.client.rpc('assign_group_organizer', {
      target_org_id: ORG_ID,
      target_group_id: GROUP_1_ID,
      target_user_id: studentClient.user.id,
      target_role: 'lead',
    })
    assert(
      studentAssignErr?.message?.includes('Access denied') || studentAssignErr?.code === '42501',
      'Ordinary student cannot assign themselves or others to groups',
      studentAssignErr?.message
    )

    // Ordinary student attempts direct table insert on group_admins
    const { error: studentDirectInsertErr } = await studentClient.client
      .from('group_admins')
      .insert({
        organization_id: ORG_ID,
        hosting_group_id: GROUP_1_ID,
        user_id: studentClient.user.id,
        role: 'lead',
      })
    assert(
      Boolean(studentDirectInsertErr),
      'Ordinary student direct INSERT on group_admins table blocked by RLS',
      studentDirectInsertErr?.message
    )

    // Club organizer (Admin B) attempts to assign someone else
    const { error: orgAssignErr } = await organizerClient.client.rpc('assign_group_organizer', {
      target_org_id: ORG_ID,
      target_group_id: GROUP_1_ID,
      target_user_id: studentClient.user.id,
      target_role: 'coordinator',
    })
    assert(
      orgAssignErr?.message?.includes('Access denied') || orgAssignErr?.code === '42501',
      'Club organizer cannot manage group assignments (only organization admins can)',
      orgAssignErr?.message
    )

    // Club organizer attempts to revoke another organizer
    const { error: orgRevokeErr } = await organizerClient.client.rpc('revoke_group_organizer', {
      target_org_id: ORG_ID,
      target_assignment_id: '37395fd7-b95c-41c2-99aa-3d38fa7529bf',
    })
    assert(
      orgRevokeErr?.message?.includes('Access denied') || orgRevokeErr?.code === '42501',
      'Club organizer cannot revoke memberships',
      orgRevokeErr?.message
    )

    // -------------------------------------------------------------------------
    // Section 3: Organization Administrator Operations
    // -------------------------------------------------------------------------
    console.log('\n--- 3. Organization Administrator Operations ---')

    // Provision Admin A as a temporary org admin for running verification
    await publicClient.rpc('grant_temp_test_org_admin', {
      p_user_id: TEST_USERS.adminA.email ? 'ea7c1579-49a9-42eb-b3db-bf6d061d41d3' : null,
      p_org_id: ORG_ID,
    })

    const orgAdminClient = await signInClient(TEST_USERS.adminA.email, TEST_USERS.adminA.pass)

    // 3A. Exact Email Account Lookup
    console.log('\n--- 3A: Exact Email Account Lookup Privacy ---')
    const { data: foundStudent, error: lookupErr } = await orgAdminClient.client.rpc('find_confirmed_user_by_exact_email', {
      target_org_id: ORG_ID,
      search_email: '  m3.test.student@campus.edu  ', // Test trimming and case-insensitivity
    })

    assert(
      !lookupErr && foundStudent?.id === studentClient.user.id,
      'Organization admin finds confirmed account by exact email',
      `ID: ${foundStudent?.id}, Email: ${foundStudent?.email}`
    )

    // Verify minimal necessary identity info returned (no tokens, passwords, encrypted metadata)
    const returnedKeys = Object.keys(foundStudent || {})
    const hasOnlyNecessaryInfo =
      returnedKeys.includes('id') &&
      returnedKeys.includes('email') &&
      returnedKeys.includes('email_confirmed_at') &&
      !returnedKeys.includes('encrypted_password') &&
      !returnedKeys.includes('raw_app_meta_data')
    assert(
      hasOnlyNecessaryInfo,
      'Email lookup returns strictly necessary identity fields (no sensitive auth internals)',
      `Keys returned: ${returnedKeys.join(', ')}`
    )

    // Non-existent email lookup returns null honestly
    const { data: missingUser, error: missingErr } = await orgAdminClient.client.rpc('find_confirmed_user_by_exact_email', {
      target_org_id: ORG_ID,
      search_email: 'ghost.account.404@campus.edu',
    })
    assert(
      !missingErr && missingUser === null,
      'Non-existent account lookup returns null honestly without error'
    )

    // 3B. Role Constraint & Organization Bounds Inspection
    console.log('\n--- 3B: Role Constraint & Boundary Enforcement ---')
    // Attempt invalid role
    const { error: invalidRoleErr } = await orgAdminClient.client.rpc('assign_group_organizer', {
      target_org_id: ORG_ID,
      target_group_id: GROUP_1_ID,
      target_user_id: studentClient.user.id,
      target_role: 'super_lead', // Invalid role
    })
    assert(
      invalidRoleErr?.message?.includes('Invalid organizer role') || invalidRoleErr?.code === '22023',
      'Invalid organizer role is rejected by database constraint guard',
      invalidRoleErr?.message
    )

    // Attempt invalid group outside organization
    const { error: invalidGroupErr } = await orgAdminClient.client.rpc('assign_group_organizer', {
      target_org_id: ORG_ID,
      target_group_id: FAKE_GROUP_ID,
      target_user_id: studentClient.user.id,
      target_role: 'lead',
    })
    assert(
      invalidGroupErr?.message?.includes('Hosting group') || invalidGroupErr?.code === '22023',
      'Group not belonging to organization is rejected honestly',
      invalidGroupErr?.message
    )

    // Cross-organization rejection
    const { error: crossOrgErr } = await orgAdminClient.client.rpc('assign_group_organizer', {
      target_org_id: FAKE_ORG_ID,
      target_group_id: GROUP_1_ID,
      target_user_id: studentClient.user.id,
      target_role: 'lead',
    })
    assert(
      crossOrgErr?.message?.includes('Access denied') || crossOrgErr?.code === '42501',
      'Cross-organization assignment attempt is rejected with 42501',
      crossOrgErr?.message
    )

    // -------------------------------------------------------------------------
    // Section 4: Valid Assignment & Multiple Co-Organizers
    // -------------------------------------------------------------------------
    console.log('\n--- 4. Valid Assignment & Multiple Co-Organizers ---')
    const { data: newAssignment, error: assignErr } = await orgAdminClient.client.rpc('assign_group_organizer', {
      target_org_id: ORG_ID,
      target_group_id: GROUP_1_ID,
      target_user_id: studentClient.user.id,
      target_role: 'coordinator',
    })

    assert(
      !assignErr && Boolean(newAssignment?.assignment_id),
      'Assigned student account as "coordinator" to Campus Coding Society',
      `Assignment ID: ${newAssignment?.assignment_id}`
    )

    const assignmentId = newAssignment?.assignment_id

    // Verify co-organizers: Campus Coding Society now has multiple organizers
    const { data: codingSocietyOrgs } = await orgAdminClient.client
      .from('group_admins')
      .select('id, user_id, role')
      .eq('hosting_group_id', GROUP_1_ID)

    assert(
      codingSocietyOrgs && codingSocietyOrgs.length >= 2,
      'Group supports multiple co-organizers simultaneously',
      `Current active organizers count: ${codingSocietyOrgs?.length}`
    )

    // -------------------------------------------------------------------------
    // Section 5: Duplicate Assignment Prevention
    // -------------------------------------------------------------------------
    console.log('\n--- 5. Duplicate Assignment Prevention ---')
    const { error: dupAssignErr } = await orgAdminClient.client.rpc('assign_group_organizer', {
      target_org_id: ORG_ID,
      target_group_id: GROUP_1_ID,
      target_user_id: studentClient.user.id,
      target_role: 'lead', // Even with a different role, duplicate (group, user) must be prevented
    })

    assert(
      dupAssignErr?.message?.includes('already an assigned organizer') || dupAssignErr?.code === '23505',
      'Duplicate assignment of the same user to the same group is prevented',
      dupAssignErr?.message
    )

    // -------------------------------------------------------------------------
    // Section 6: Active Session Event Creation (Authorized)
    // -------------------------------------------------------------------------
    console.log('\n--- 6. Active Session Event Creation by New Organizer ---')
    const testEventSlug = `test-organizer-auth-${Date.now()}`
    const { data: createdEvent, error: createEventErr } = await studentClient.client
      .from('events')
      .insert({
        organization_id: ORG_ID,
        hosting_group_id: GROUP_1_ID,
        slug: testEventSlug,
        title: 'Temporary Milestone 4 Verification Event',
        category: 'Technical Workshop',
        status: 'draft',
        is_blocked: false,
        starts_at: new Date(Date.now() + 86400000).toISOString(),
        ends_at: new Date(Date.now() + 90000000).toISOString(),
        location: 'Computer Lab 3, Campus Tech Center',
        short_description: 'Temporary event to verify active session write permissions.',
        description: 'Temporary verification description.',
      })
      .select('id, title, status')

    assert(
      !createEventErr && createdEvent?.length === 1,
      'Newly assigned organizer can create draft event using their active session',
      createdEvent?.[0]?.title
    )

    const testEventId = createdEvent?.[0]?.id

    // -------------------------------------------------------------------------
    // Section 7: Revocation Execution & Audit Preservation
    // -------------------------------------------------------------------------
    console.log('\n--- 7. Revoke Organizer Access & Audit Retention ---')
    const { data: revokeResult, error: revokeErr } = await orgAdminClient.client.rpc('revoke_group_organizer', {
      target_org_id: ORG_ID,
      target_assignment_id: assignmentId,
    })

    assert(
      !revokeErr && revokeResult?.success === true,
      'Revoked organizer access successfully in database',
      `Removed Assignment ID: ${revokeResult?.removed_assignment_id}`
    )

    // Verify user account in auth.users was preserved
    const { data: userStillExists } = await orgAdminClient.client.rpc('find_confirmed_user_by_exact_email', {
      target_org_id: ORG_ID,
      search_email: TEST_USERS.student.email,
    })
    assert(
      userStillExists?.id === studentClient.user.id,
      'User account in auth.users is fully preserved after group revocation'
    )

    // Verify existing group events were preserved
    const { data: preservedEvent } = await orgAdminClient.client
      .from('events')
      .select('id, title, status')
      .eq('id', testEventId)
    assert(
      preservedEvent?.length === 1,
      'Group event remains fully preserved after organizer revocation'
    )

    // -------------------------------------------------------------------------
    // Section 8: Revocation Immediate Write Denial on Active Session
    // -------------------------------------------------------------------------
    console.log('\n--- 8. Immediate Write Denial on Active Existing Session ---')
    // Without re-logging in or renewing token, studentClient attempts to update the event
    const { data: updateAfterRevoke, error: updateAfterRevokeErr } = await studentClient.client
      .from('events')
      .update({ title: 'Tampered Title After Revocation' })
      .eq('id', testEventId)
      .select()

    assert(
      updateAfterRevoke?.length === 0 || Boolean(updateAfterRevokeErr),
      'Revoked organizer is immediately denied event updates on their ACTIVE session',
      updateAfterRevokeErr ? updateAfterRevokeErr.message : '0 rows updated (RLS policy denied write)'
    )

    // StudentClient attempts to insert another event
    const { error: insertAfterRevokeErr } = await studentClient.client
      .from('events')
      .insert({
        organization_id: ORG_ID,
        hosting_group_id: GROUP_1_ID,
        slug: `denied-after-revoke-${Date.now()}`,
        title: 'Unauthorized Event Attempt',
        category: 'Technical Workshop',
        status: 'draft',
        is_blocked: false,
        starts_at: new Date(Date.now() + 86400000).toISOString(),
        ends_at: new Date(Date.now() + 90000000).toISOString(),
        location: 'Lab',
        short_description: 'Should fail',
        description: 'Should fail',
      })

    assert(
      Boolean(insertAfterRevokeErr),
      'Revoked organizer is immediately denied event insertion on their ACTIVE session',
      insertAfterRevokeErr?.message
    )

    // -------------------------------------------------------------------------
    // Section 9: Cleanup & Permanent Admin Invariance
    // -------------------------------------------------------------------------
    console.log('\n--- 9. Cleanup & Permanent Administrator Invariance ---')
    // Clean up test event
    if (testEventId) {
      await publicClient.rpc('cleanup_test_event', { p_event_id: testEventId })
      console.log('Temporary test event cleaned up.')
    }

    // Revoke temporary test org admin from Admin A
    await publicClient.rpc('revoke_temp_test_org_admin', {
      p_user_id: 'ea7c1579-49a9-42eb-b3db-bf6d061d41d3',
      p_org_id: ORG_ID,
    })
    console.log('Temporary org admin access removed from Admin A.')

    // Verify permanent administrator is untouched via secure RPC
    const { data: permStatus, error: permErr } = await publicClient.rpc('verify_permanent_admin_status')

    assert(
      !permErr && permStatus?.permanent_admin_exists === true,
      'Permanent administrator (e89daae5-d735-458b-8c21-f998899d30fa) is preserved intact with role "admin"',
      `permanent_admin_exists: ${permStatus?.permanent_admin_exists}`
    )
    assert(
      permStatus?.count === 1,
      'Organization admins roster returned to exactly 1 permanent administrator',
      `Current count: ${permStatus?.count}`
    )

    // -------------------------------------------------------------------------
    // Summary
    // -------------------------------------------------------------------------
    console.log('\n=================================================================')
    console.log(`VERIFICATION RESULTS: ${passed} PASSED, ${failed} FAILED`)
    console.log('=================================================================')

    if (failed > 0) process.exit(1)
  } catch (err) {
    console.error('Unexpected verification exception:', err)
    process.exit(1)
  }
}

runVerification()
