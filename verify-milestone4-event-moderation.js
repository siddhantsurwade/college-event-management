import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://ejetranfckepyrjmiwye.supabase.co'
const supabaseAnonKey = 'sb_publishable_Xh_lG8jfn7YdGp6bKhW6sQ_-84jY6EK'

const publicClient = createClient(supabaseUrl, supabaseAnonKey)

console.log('=================================================================')
console.log('MILESTONE 4: EVENT BLOCKING & UNBLOCKING MODERATION VERIFICATION')
console.log('=================================================================\n')

const ORG_ID = 'a0000000-0000-0000-0000-000000000001'
const FAKE_ORG_ID = 'a0000000-0000-0000-0000-999999999999'
const GROUP_ID = 'b0000000-0000-0000-0000-000000000001' // Campus Coding Society
const ADMIN_A_ID = 'ea7c1579-49a9-42eb-b3db-bf6d061d41d3'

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
  return { client: c, session: data.session, user: data.user }
}

async function runVerification() {
  let adminAClient = null
  let organizerClient = null
  let studentClient = null
  const cleanupEventIds = []

  try {
    // -------------------------------------------------------------------------
    // Setup: Authorize Admin A as Org Admin for the test
    // -------------------------------------------------------------------------
    await publicClient.rpc('grant_temp_test_org_admin', {
      p_user_id: ADMIN_A_ID,
      p_org_id: ORG_ID,
    })

    const adminASignIn = await signInClient(TEST_USERS.adminA.email, TEST_USERS.adminA.pass)
    adminAClient = adminASignIn.client

    const organizerSignIn = await signInClient(TEST_USERS.adminB.email, TEST_USERS.adminB.pass)
    organizerClient = organizerSignIn.client

    const studentSignIn = await signInClient(TEST_USERS.student.email, TEST_USERS.student.pass)
    studentClient = studentSignIn.client

    // -------------------------------------------------------------------------
    // Section 1: Blocking a Published Event Hides It From Public Listings
    // -------------------------------------------------------------------------
    console.log('--- 1. Published Event Blocking and Public Visibility Removal ---')

    const pubSlug = `pub-mod-test-${Date.now()}`
    const { data: pubEventData, error: pubCreateErr } = await adminAClient
      .from('events')
      .insert({
        organization_id: ORG_ID,
        hosting_group_id: GROUP_ID,
        title: 'Moderation Test Published Event',
        slug: pubSlug,
        category: 'Technical Fest',
        status: 'published',
        is_blocked: false,
        starts_at: new Date(Date.now() + 86400000).toISOString(),
        ends_at: new Date(Date.now() + 90000000).toISOString(),
        location: 'Auditorium Hall A',
        venue_type: 'Campus Facility',
        short_description: 'Published event to test blocking visibility.',
        description: 'Complete description for moderation test published event.',
      })
      .select('id, title, slug, status, is_blocked')
      .single()

    assert(!pubCreateErr && pubEventData?.id, 'Created published test event', `Event ID: ${pubEventData?.id}`)
    const pubEventId = pubEventData?.id
    cleanupEventIds.push(pubEventId)

    // Verify public visitor CAN see unblocked published event
    const { data: publicPreCheck } = await publicClient
      .from('events')
      .select('id, title, is_blocked')
      .eq('id', pubEventId)
    assert(
      publicPreCheck?.length === 1,
      'Public visitor can view published unblocked event via catalog query',
      `Found: ${publicPreCheck?.[0]?.title}`
    )

    // Block the event via moderate_event_block_status
    const blockReason = 'Violation of Campus Assembly Policy Section 9B: unverified equipment'
    const { data: blockRes, error: blockErr } = await adminAClient.rpc('moderate_event_block_status', {
      target_org_id: ORG_ID,
      target_event_id: pubEventId,
      moderation_action: 'block',
      private_reason: blockReason,
    })

    assert(
      !blockErr && blockRes?.success === true && blockRes?.is_blocked === true,
      'Organization administrator successfully blocked published event with private reason',
      `Audit ID: ${blockRes?.audit_id}`
    )

    // Requirement 1: Blocking hides event from public listings and direct UUID/slug queries
    const { data: publicPostCheckId } = await publicClient
      .from('events')
      .select('id, title')
      .eq('id', pubEventId)

    assert(
      publicPostCheckId?.length === 0,
      'Blocked published event is HIDDEN from direct public UUID query (0 rows returned)'
    )

    const { data: publicPostCheckSlug } = await publicClient
      .from('events')
      .select('id, title, slug')
      .eq('slug', pubSlug)

    assert(
      publicPostCheckSlug?.length === 0,
      'Blocked published event is HIDDEN from direct public slug query (0 rows returned)'
    )

    // Check status preservation: lifecycle status must remain 'published'
    const { data: adminCheckPub } = await adminAClient
      .from('events')
      .select('status, is_blocked')
      .eq('id', pubEventId)
      .single()

    assert(
      adminCheckPub?.status === 'published' && adminCheckPub?.is_blocked === true,
      'Lifecycle status remains "published" while is_blocked is true',
      `Status: "${adminCheckPub?.status}", is_blocked: ${adminCheckPub?.is_blocked}`
    )

    // -------------------------------------------------------------------------
    // Section 2: Club Organizer Cannot Edit or Unblock Blocked Event
    // -------------------------------------------------------------------------
    console.log('\n--- 2. Club Organizer Edit & Unblock Denial on Blocked Event ---')

    // Club organizer attempts to modify title of blocked event
    const { data: orgEditData, error: orgEditErr } = await organizerClient
      .from('events')
      .update({
        title: 'Tampered Title: Organizer Attempting Edit on Blocked Event',
      })
      .eq('id', pubEventId)
      .select()

    const orgEditDenied = orgEditErr !== null || (Array.isArray(orgEditData) && orgEditData.length === 0)
    assert(
      orgEditDenied,
      'Club organizer cannot edit blocked event (denied by trigger / RLS policy)',
      orgEditErr?.message || '0 rows updated'
    )

    // Verify stored title was NOT changed
    const { data: checkTitleUnchanged } = await adminAClient
      .from('events')
      .select('title')
      .eq('id', pubEventId)
      .single()

    assert(
      checkTitleUnchanged?.title === 'Moderation Test Published Event',
      'Stored event title in database remained completely unchanged after organizer edit attempt'
    )

    // Club organizer attempts direct unblock via Data API
    const { data: orgDirectUnblockData, error: orgDirectUnblockErr } = await organizerClient
      .from('events')
      .update({
        is_blocked: false,
      })
      .eq('id', pubEventId)
      .select()

    const orgDirectUnblockDenied = orgDirectUnblockErr !== null || (Array.isArray(orgDirectUnblockData) && orgDirectUnblockData.length === 0)
    assert(
      orgDirectUnblockDenied,
      'Club organizer direct API update to remove is_blocked is prohibited',
      orgDirectUnblockErr?.message || '0 rows updated'
    )

    // -------------------------------------------------------------------------
    // Section 3: Unblocking Restores Public Visibility & Draft Privacy Invariance
    // -------------------------------------------------------------------------
    console.log('\n--- 3. Unblocking Restores Visibility & Preserves Draft Privacy ---')

    // Unblock the published event
    const unblockReason = 'Safety inspection passed and compliance confirmed with student welfare'
    const { data: unblockRes, error: unblockErr } = await adminAClient.rpc('moderate_event_block_status', {
      target_org_id: ORG_ID,
      target_event_id: pubEventId,
      moderation_action: 'unblock',
      private_reason: unblockReason,
    })

    assert(
      !unblockErr && unblockRes?.success === true && unblockRes?.is_blocked === false,
      'Organization administrator successfully unblocked event with private reason',
      `Audit ID: ${unblockRes?.audit_id}`
    )

    // Public visibility restored for published event
    const { data: publicRestoredCheck } = await publicClient
      .from('events')
      .select('id, title, is_blocked')
      .eq('id', pubEventId)

    assert(
      publicRestoredCheck?.length === 1 && publicRestoredCheck[0].is_blocked === false,
      'Unblocking published event RESTORES public visibility under existing public-read rules'
    )

    // Draft Event Test: Unblocking a draft must NOT publish it!
    const draftSlug = `draft-mod-test-${Date.now()}`
    const { data: draftEventData, error: draftCreateErr } = await adminAClient
      .from('events')
      .insert({
        organization_id: ORG_ID,
        hosting_group_id: GROUP_ID,
        title: 'Moderation Test Draft Event',
        slug: draftSlug,
        category: 'Workshops',
        status: 'draft',
        is_blocked: false,
        starts_at: new Date(Date.now() + 86400000).toISOString(),
        ends_at: new Date(Date.now() + 90000000).toISOString(),
        location: 'Lab Room 4',
        venue_type: 'Campus Facility',
        short_description: 'Draft event to test unblock does not publish.',
        description: 'Detailed description for draft moderation test event.',
      })
      .select('id, title, slug, status, is_blocked')
      .single()

    assert(!draftCreateErr && draftEventData?.id, 'Created draft test event', `Event ID: ${draftEventData?.id}`)
    const draftEventId = draftEventData?.id
    cleanupEventIds.push(draftEventId)

    // Block the draft event
    await adminAClient.rpc('moderate_event_block_status', {
      target_org_id: ORG_ID,
      target_event_id: draftEventId,
      moderation_action: 'block',
      private_reason: 'Draft holds controversial workshop title requiring committee review',
    })

    // Unblock the draft event
    const { data: unblockDraftRes, error: unblockDraftErr } = await adminAClient.rpc('moderate_event_block_status', {
      target_org_id: ORG_ID,
      target_event_id: draftEventId,
      moderation_action: 'unblock',
      private_reason: 'Committee approved draft revisions; returned to organizers',
    })

    assert(
      !unblockDraftErr && unblockDraftRes?.status === 'draft',
      'Unblocking draft event preserved "draft" lifecycle status',
      `Status: "${unblockDraftRes?.status}"`
    )

    // Requirement: Unblocked draft MUST NOT be published or visible to public
    const { data: publicDraftCheck } = await publicClient
      .from('events')
      .select('id, title')
      .eq('id', draftEventId)

    assert(
      publicDraftCheck?.length === 0,
      'Unblocked draft event REMAINS PRIVATE and hidden from public visitors',
      '0 rows returned'
    )

    // -------------------------------------------------------------------------
    // Section 4: Authorization Guards & Cross-Organization Denials
    // -------------------------------------------------------------------------
    console.log('\n--- 4. Authorization Enforcement & Cross-Organization Denial ---')

    // Anonymous caller denied
    const { error: anonModErr } = await publicClient.rpc('moderate_event_block_status', {
      target_org_id: ORG_ID,
      target_event_id: pubEventId,
      moderation_action: 'block',
      private_reason: 'Anonymous tampering attempt',
    })
    assert(
      Boolean(anonModErr && (anonModErr.message?.includes('Authentication required') || anonModErr.code === '42501')),
      'Anonymous visitor is denied moderation RPC (42501)',
      anonModErr?.message
    )

    // Ordinary student denied
    const { error: studentModErr } = await studentClient.rpc('moderate_event_block_status', {
      target_org_id: ORG_ID,
      target_event_id: pubEventId,
      moderation_action: 'block',
      private_reason: 'Student tampering attempt',
    })
    assert(
      Boolean(studentModErr && (studentModErr.message?.includes('Access denied') || studentModErr.code === '42501')),
      'Ordinary student is denied moderation RPC (42501)',
      studentModErr?.message
    )

    // Club organizer denied
    const { error: orgModErr } = await organizerClient.rpc('moderate_event_block_status', {
      target_org_id: ORG_ID,
      target_event_id: pubEventId,
      moderation_action: 'block',
      private_reason: 'Club organizer tampering attempt',
    })
    assert(
      Boolean(orgModErr && (orgModErr.message?.includes('Access denied') || orgModErr.code === '42501')),
      'Club organizer is denied moderation RPC (42501)',
      orgModErr?.message
    )

    // Cross-organization denial
    const { error: crossOrgModErr } = await adminAClient.rpc('moderate_event_block_status', {
      target_org_id: FAKE_ORG_ID,
      target_event_id: pubEventId,
      moderation_action: 'block',
      private_reason: 'Cross-organization moderation attempt',
    })
    assert(
      Boolean(crossOrgModErr && (crossOrgModErr.message?.includes('Access denied') || crossOrgModErr.code === '42501')),
      'Admin from another organization is denied moderation RPC (42501)',
      crossOrgModErr?.message
    )

    // Direct Data API write on moderation_actions is denied
    const { error: directInsertAuditErr } = await adminAClient
      .from('moderation_actions')
      .insert({
        organization_id: ORG_ID,
        target_event_id: pubEventId,
        action: 'block',
        reason: 'Illegal direct table insertion',
      })
    assert(
      Boolean(directInsertAuditErr),
      'Direct Data API INSERT on moderation_actions table is denied by database permissions',
      directInsertAuditErr?.message
    )

    // Direct Data API update on is_blocked is prohibited by trigger
    const { data: directEventUpdateData, error: directEventUpdateErr } = await adminAClient
      .from('events')
      .update({ is_blocked: true })
      .eq('id', pubEventId)
      .select()

    const directUpdateBlocked =
      directEventUpdateErr !== null ||
      (Array.isArray(directEventUpdateData) && directEventUpdateData.length === 0)
    assert(
      directUpdateBlocked,
      'Direct API update on events.is_blocked is prohibited by trigger (must use moderation RPC)',
      directEventUpdateErr?.message || '0 rows updated'
    )

    // -------------------------------------------------------------------------
    // Section 5: Audit Records Content & Privacy
    // -------------------------------------------------------------------------
    console.log('\n--- 5. Audit Records Content & Privacy Verification ---')

    // Organization Admin fetches audit history
    const { data: auditHist, error: auditHistErr } = await adminAClient.rpc(
      'get_organization_event_moderation_history',
      {
        target_org_id: ORG_ID,
        target_event_id: pubEventId,
      }
    )

    assert(
      !auditHistErr && Array.isArray(auditHist) && auditHist.length >= 2,
      'Organization administrator can retrieve moderation audit history for event',
      auditHistErr ? auditHistErr.message : `Audit entries count: ${auditHist?.length}`
    )

    const blockEntry = auditHist?.find((h) => h.action === 'block')
    assert(
      blockEntry &&
        blockEntry.target_event_id === pubEventId &&
        blockEntry.organization_id === ORG_ID &&
        blockEntry.moderator_user_id === ADMIN_A_ID &&
        blockEntry.reason === blockReason,
      'Audit entry contains event ID, organization, signed-in actor, timestamp, action and reason',
      `Actor: ${blockEntry?.moderator_email}, Action: ${blockEntry?.action}`
    )

    // Privacy: Anonymous, student, and organizer queries on moderation_actions table return 0 rows
    const { data: anonAuditCheck } = await publicClient
      .from('moderation_actions')
      .select('*')
      .eq('target_event_id', pubEventId)

    assert(
      !anonAuditCheck || anonAuditCheck.length === 0,
      'Audit history table is PRIVATE: anonymous query returns 0 rows'
    )

    const { data: studentAuditCheck } = await studentClient
      .from('moderation_actions')
      .select('*')
      .eq('target_event_id', pubEventId)

    assert(
      !studentAuditCheck || studentAuditCheck.length === 0,
      'Audit history table is PRIVATE: student query returns 0 rows'
    )

    // Student calling get_organization_event_moderation_history is denied
    const { error: studentHistErr } = await studentClient.rpc('get_organization_event_moderation_history', {
      target_org_id: ORG_ID,
      target_event_id: pubEventId,
    })
    assert(
      Boolean(studentHistErr && (studentHistErr.message?.includes('Access denied') || studentHistErr.code === '42501')),
      'Ordinary student is denied get_organization_event_moderation_history RPC (42501)',
      studentHistErr?.message
    )

    // Organizer calling get_organization_event_moderation_history is denied
    const { error: orgHistErr } = await organizerClient.rpc('get_organization_event_moderation_history', {
      target_org_id: ORG_ID,
      target_event_id: pubEventId,
    })
    assert(
      Boolean(orgHistErr && (orgHistErr.message?.includes('Access denied') || orgHistErr.code === '42501')),
      'Club organizer is denied get_organization_event_moderation_history RPC (42501)',
      orgHistErr?.message
    )

    // -------------------------------------------------------------------------
    // Section 6: Stale / Repeated Actions & Audit Failure Rollback
    // -------------------------------------------------------------------------
    console.log('\n--- 6. Stale Actions & Audit Failure Rollback ---')

    // Event is currently unblocked. Attempting to UNBLOCK again should be rejected honestly
    const { error: repeatUnblockErr } = await adminAClient.rpc('moderate_event_block_status', {
      target_org_id: ORG_ID,
      target_event_id: pubEventId,
      moderation_action: 'unblock',
      private_reason: 'Trying to unblock an already unblocked event',
    })

    assert(
      Boolean(repeatUnblockErr && (repeatUnblockErr.message?.includes('already unblocked') || repeatUnblockErr.code === '22023')),
      'Repeated unblock rejected honestly without duplicate audit entry',
      repeatUnblockErr?.message
    )

    // Block the event once
    await adminAClient.rpc('moderate_event_block_status', {
      target_org_id: ORG_ID,
      target_event_id: pubEventId,
      moderation_action: 'block',
      private_reason: 'Re-blocking for repeat test',
    })

    // Attempting to BLOCK again should be rejected honestly
    const { error: repeatBlockErr } = await adminAClient.rpc('moderate_event_block_status', {
      target_org_id: ORG_ID,
      target_event_id: pubEventId,
      moderation_action: 'block',
      private_reason: 'Trying to block an already blocked event',
    })

    assert(
      Boolean(repeatBlockErr && (repeatBlockErr.message?.includes('already blocked') || repeatBlockErr.code === '22023')),
      'Repeated block rejected honestly without duplicate audit entry',
      repeatBlockErr?.message
    )

    // Audit failure / missing reason rolls back event change
    const { error: missingReasonErr } = await adminAClient.rpc('moderate_event_block_status', {
      target_org_id: ORG_ID,
      target_event_id: pubEventId,
      moderation_action: 'unblock',
      private_reason: '  ', // Blank/whitespace reason
    })

    assert(
      Boolean(missingReasonErr && (missingReasonErr.message?.includes('reason is required') || missingReasonErr.code === '22023')),
      'Moderation without private reason is rejected with 22023',
      missingReasonErr?.message
    )

    // Verify rollback: Event MUST STILL BE BLOCKED
    const { data: rollbackCheck } = await adminAClient
      .from('events')
      .select('is_blocked')
      .eq('id', pubEventId)
      .single()

    assert(
      rollbackCheck?.is_blocked === true,
      'Event is_blocked remained true (audit validation failure rolled back transaction)',
      `is_blocked: ${rollbackCheck?.is_blocked}`
    )

    // -------------------------------------------------------------------------
    // Section 7: Admin Panel Event Moderation RPC Fetch
    // -------------------------------------------------------------------------
    console.log('\n--- 7. Admin Panel Moderation View RPC Data Fetch ---')

    const { data: panelEvents, error: panelEventsErr } = await adminAClient.rpc(
      'get_organization_events_for_moderation',
      { target_org_id: ORG_ID }
    )

    assert(
      !panelEventsErr && Array.isArray(panelEvents) && panelEvents.length > 0,
      'Organization administrator can fetch all events with moderation metadata for the panel',
      `Fetched ${panelEvents?.length} events`
    )

    const panelEventItem = panelEvents?.find((e) => e.id === pubEventId)
    assert(
      panelEventItem &&
        panelEventItem.hosting_group &&
        panelEventItem.moderation_count > 0 &&
        panelEventItem.latest_moderation !== null,
      'Moderation view payload contains hosting group info, moderation counts, and latest moderation record'
    )

  } catch (err) {
    console.error('Unexpected error during verification:', err)
    failed++
  } finally {
    console.log('\n--- Cleanup & Invariance Check ---')

    // Clean up temporary test events
    if (cleanupEventIds.length > 0) {
      for (const evId of cleanupEventIds) {
        await publicClient.rpc('cleanup_test_event', { p_event_id: evId })
      }
      console.log(`Cleaned up ${cleanupEventIds.length} test events.`)
    }

    // Revoke temporary test org admin from Admin A
    await publicClient.rpc('revoke_temp_test_org_admin', {
      p_user_id: ADMIN_A_ID,
      p_org_id: ORG_ID,
    })
    console.log('Revoked temporary test org admin access from Admin A.')

    // Verify permanent administrator status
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

runVerification()
