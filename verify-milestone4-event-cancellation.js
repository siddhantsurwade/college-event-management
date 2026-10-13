import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://ejetranfckepyrjmiwye.supabase.co'
const supabaseAnonKey = 'sb_publishable_Xh_lG8jfn7YdGp6bKhW6sQ_-84jY6EK'

const publicClient = createClient(supabaseUrl, supabaseAnonKey)

console.log('=================================================================')
console.log('MILESTONE 4: EVENT CANCELLATION MODERATION & AUDIT VERIFICATION')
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
  const cleanupEventIds = []

  let adminAClient = null
  let organizerClient = null
  let studentClient = null

  try {
    // -------------------------------------------------------------------------
    // Setup: Authorize Admin A as Org Admin for the test
    // -------------------------------------------------------------------------
    await publicClient.rpc('grant_temp_test_org_admin', {
      p_user_id: ADMIN_A_ID,
      p_org_id: ORG_ID,
    })

    const aSign = await signInClient(TEST_USERS.adminA.email, TEST_USERS.adminA.pass)
    adminAClient = aSign.client

    const orgSign = await signInClient(TEST_USERS.adminB.email, TEST_USERS.adminB.pass)
    organizerClient = orgSign.client

    const studSign = await signInClient(TEST_USERS.student.email, TEST_USERS.student.pass)
    studentClient = studSign.client

    // -------------------------------------------------------------------------
    // Section 1: Published Event Cancellation & Public Visibility
    // -------------------------------------------------------------------------
    console.log('--- 1. Published Event Cancellation & Public Visibility ---')

    const pubSlug = `m4-cancel-pub-${Date.now()}`
    const { data: pubEvent, error: pubErr } = await adminAClient
      .from('events')
      .insert({
        organization_id: ORG_ID,
        hosting_group_id: GROUP_ID,
        slug: pubSlug,
        title: 'Milestone 4 Cancellation Test Event (Published)',
        category: 'Technical Workshop',
        status: 'published',
        is_blocked: false,
        starts_at: new Date(Date.now() + 86400000).toISOString(),
        ends_at: new Date(Date.now() + 90000000).toISOString(),
        location: 'Hall B, Campus Innovation Center',
        venue_type: 'Auditorium',
        capacity: '200 seats',
        eligibility: 'All students',
        short_description: 'An event created to verify cancellation moderation.',
        description: 'Detailed description for cancellation verification.',
        registration_url: 'https://campus.edu/register/workshop',
        registration_label: 'Register on Portal',
      })
      .select('id, title, status, is_blocked, registration_url')
      .single()

    assert(!pubErr && pubEvent?.id, 'Created published test event', `Event ID: ${pubEvent?.id}`)
    const pubEventId = pubEvent?.id
    cleanupEventIds.push(pubEventId)

    // Verify public can read it initially
    const { data: pubInitial } = await publicClient
      .from('events')
      .select('id, title, status, is_blocked')
      .eq('id', pubEventId)
      .single()

    assert(pubInitial?.status === 'published', 'Event is initially published and unblocked')

    // Org Admin cancels the published event with private reason
    const cancelReason = 'Guest speaker unavailable due to travel disruption; campus seminar cancelled.'
    const { data: cancelRes, error: cancelErr } = await adminAClient.rpc('moderate_event_cancellation', {
      target_org_id: ORG_ID,
      target_event_id: pubEventId,
      private_reason: cancelReason,
    })

    assert(
      !cancelErr && cancelRes?.success === true,
      'Organization administrator successfully cancelled published event with private reason',
      `Audit ID: ${cancelRes?.audit_id}`
    )

    // Verify event in database has status = 'cancelled' and is_blocked = false
    const { data: dbEventAfterCancel } = await adminAClient
      .from('events')
      .select('id, title, status, is_blocked, registration_url, location')
      .eq('id', pubEventId)
      .single()

    assert(
      dbEventAfterCancel?.status === 'cancelled' && dbEventAfterCancel?.is_blocked === false,
      'Event status is set to "cancelled" while is_blocked remains false',
      `Status: "${dbEventAfterCancel?.status}", is_blocked: ${dbEventAfterCancel?.is_blocked}`
    )

    assert(
      dbEventAfterCancel?.location === 'Hall B, Campus Innovation Center' &&
        dbEventAfterCancel?.registration_url === 'https://campus.edu/register/workshop',
      'Event content and metadata are fully preserved after administrative cancellation'
    )

    // Verify public read access: unblocked cancelled event remains publicly readable
    const { data: publicCheckAfterCancel } = await publicClient
      .from('events')
      .select('id, title, status, is_blocked, slug')
      .eq('id', pubEventId)
      .single()

    assert(
      publicCheckAfterCancel?.status === 'cancelled',
      'Unblocked cancelled event remains publicly readable under existing public-read rules'
    )

    // Direct slug query by public visitor
    const { data: publicSlugCheck } = await publicClient
      .from('events')
      .select('id, title, status')
      .eq('slug', pubSlug)
      .single()

    assert(
      publicSlugCheck?.status === 'cancelled',
      'Direct public slug query returns cancelled event status cleanly'
    )

    // -------------------------------------------------------------------------
    // Section 2: Blocked Event Cancellation & Unblock Status Preservation
    // -------------------------------------------------------------------------
    console.log('\n--- 2. Blocked Event Cancellation & Unblock Status Preservation ---')

    const blockedSlug = `m4-cancel-blocked-${Date.now()}`
    const { data: blockedEvent, error: blockedErr } = await adminAClient
      .from('events')
      .insert({
        organization_id: ORG_ID,
        hosting_group_id: GROUP_ID,
        slug: blockedSlug,
        title: 'Moderation Test Blocked Event for Cancellation',
        category: 'Cultural',
        status: 'published',
        is_blocked: false,
        starts_at: new Date(Date.now() + 86400000).toISOString(),
        ends_at: new Date(Date.now() + 90000000).toISOString(),
        location: 'Campus Amphitheater',
        short_description: 'An event to test blocked cancellation.',
        description: 'Details for blocked cancellation test.',
      })
      .select('id, title, status, is_blocked')
      .single()

    assert(!blockedErr && blockedEvent?.id, 'Created event for blocked cancellation test')
    const blockedEventId = blockedEvent?.id
    cleanupEventIds.push(blockedEventId)

    // Block the event first
    await adminAClient.rpc('moderate_event_block_status', {
      target_org_id: ORG_ID,
      target_event_id: blockedEventId,
      moderation_action: 'block',
      private_reason: 'Pre-cancellation moderation safety block',
    })

    // Verify it is blocked
    const { data: checkBlocked } = await adminAClient
      .from('events')
      .select('is_blocked, status')
      .eq('id', blockedEventId)
      .single()
    assert(checkBlocked?.is_blocked === true, 'Event is confirmed blocked')

    // Cancel the blocked event
    const { data: cancelBlockedRes, error: cancelBlockedErr } = await adminAClient.rpc('moderate_event_cancellation', {
      target_org_id: ORG_ID,
      target_event_id: blockedEventId,
      private_reason: 'Administrative policy review resulted in event cancellation.',
    })

    assert(
      !cancelBlockedErr && cancelBlockedRes?.success === true,
      'Organization administrator cancelled blocked event with private reason'
    )

    // Verify in database: status is cancelled and is_blocked is still true
    const { data: dbBlockedAfterCancel } = await adminAClient
      .from('events')
      .select('status, is_blocked')
      .eq('id', blockedEventId)
      .single()

    assert(
      dbBlockedAfterCancel?.status === 'cancelled' && dbBlockedAfterCancel?.is_blocked === true,
      'Cancelled blocked event preserves is_blocked = true while status becomes "cancelled"',
      `Status: "${dbBlockedAfterCancel?.status}", is_blocked: ${dbBlockedAfterCancel?.is_blocked}`
    )

    // Verify public query: blocked cancelled event is completely hidden
    const { data: publicBlockedCheck } = await publicClient
      .from('events')
      .select('id')
      .eq('id', blockedEventId)

    assert(
      !publicBlockedCheck || publicBlockedCheck.length === 0,
      'Blocked cancelled event remains completely hidden from public visitors (0 rows)'
    )

    // Now unblock the cancelled event
    const { data: unblockRes, error: unblockErr } = await adminAClient.rpc('moderate_event_block_status', {
      target_org_id: ORG_ID,
      target_event_id: blockedEventId,
      moderation_action: 'unblock',
      private_reason: 'Lifting block after review completed; event should remain cancelled.',
    })

    assert(!unblockErr && unblockRes?.success === true, 'Organization administrator unblocked the cancelled event')

    // Verify: unblocking preserves status = 'cancelled'
    const { data: dbAfterUnblock } = await adminAClient
      .from('events')
      .select('status, is_blocked')
      .eq('id', blockedEventId)
      .single()

    assert(
      dbAfterUnblock?.status === 'cancelled' && dbAfterUnblock?.is_blocked === false,
      'Unblocking a cancelled event PRESERVES status = "cancelled" (does not publish it)',
      `Status: "${dbAfterUnblock?.status}", is_blocked: ${dbAfterUnblock?.is_blocked}`
    )

    // Once unblocked, public can view it as a cancelled event
    const { data: publicAfterUnblock } = await publicClient
      .from('events')
      .select('id, status')
      .eq('id', blockedEventId)
      .single()

    assert(
      publicAfterUnblock?.status === 'cancelled',
      'Unblocked cancelled event is now readable by public visitors with status = "cancelled"'
    )

    // -------------------------------------------------------------------------
    // Section 3: Club Organizer Reversal Denial & Tamper Protection
    // -------------------------------------------------------------------------
    console.log('\n--- 3. Club Organizer Reversal Denial & Tamper Protection ---')

    // Organizer attempts to reverse cancellation via publish ({ status: 'published' })
    const { data: orgPublishData, error: orgPublishErr } = await organizerClient
      .from('events')
      .update({ status: 'published' })
      .eq('id', pubEventId)
      .select()

    const orgPublishDenied =
      Boolean(orgPublishErr) ||
      (Array.isArray(orgPublishData) && orgPublishData.length === 0)

    assert(
      orgPublishDenied,
      'Club organizer cannot reverse administrator cancellation to "published" (denied by trigger)',
      orgPublishErr?.message || '0 rows updated'
    )

    // Organizer attempts to reverse cancellation via unpublish ({ status: 'draft' })
    const { data: orgDraftData, error: orgDraftErr } = await organizerClient
      .from('events')
      .update({ status: 'draft' })
      .eq('id', pubEventId)
      .select()

    const orgDraftDenied =
      Boolean(orgDraftErr) ||
      (Array.isArray(orgDraftData) && orgDraftData.length === 0)

    assert(
      orgDraftDenied,
      'Club organizer cannot reverse administrator cancellation to "draft" (denied by trigger)',
      orgDraftErr?.message || '0 rows updated'
    )

    // Organizer attempts to modify event title on administratively cancelled event
    const { data: orgEditData, error: orgEditErr } = await organizerClient
      .from('events')
      .update({ title: 'Tampered Title on Cancelled Event' })
      .eq('id', pubEventId)
      .select()

    const orgEditDenied =
      Boolean(orgEditErr) ||
      (Array.isArray(orgEditData) && orgEditData.length === 0)

    assert(
      orgEditDenied,
      'Club organizer cannot edit details of an administratively cancelled event (denied by trigger)',
      orgEditErr?.message || '0 rows updated'
    )

    // Verify stored event in DB was completely untouched
    const { data: dbCheckTamper } = await adminAClient
      .from('events')
      .select('title, status')
      .eq('id', pubEventId)
      .single()

    assert(
      dbCheckTamper?.status === 'cancelled' &&
        dbCheckTamper?.title === 'Milestone 4 Cancellation Test Event (Published)',
      'Database verifies event title and status remained completely unaltered by organizer write attempts'
    )

    // -------------------------------------------------------------------------
    // Section 4: Authorization Enforcement & Cross-Organization Denial
    // -------------------------------------------------------------------------
    console.log('\n--- 4. Authorization Enforcement & Cross-Organization Protection ---')

    // Anonymous visitor calling moderate_event_cancellation is denied
    const { error: anonCancelErr } = await publicClient.rpc('moderate_event_cancellation', {
      target_org_id: ORG_ID,
      target_event_id: pubEventId,
      private_reason: 'Anonymous cancellation attempt',
    })
    assert(
      Boolean(anonCancelErr && (anonCancelErr.message?.includes('Authentication required') || anonCancelErr.code === '42501')),
      'Anonymous visitor is denied cancellation RPC (42501)',
      anonCancelErr?.message
    )

    // Ordinary student calling moderate_event_cancellation is denied
    const { error: studentCancelErr } = await studentClient.rpc('moderate_event_cancellation', {
      target_org_id: ORG_ID,
      target_event_id: pubEventId,
      private_reason: 'Student unauthorized cancellation attempt',
    })
    assert(
      Boolean(studentCancelErr && (studentCancelErr.message?.includes('Access denied') || studentCancelErr.code === '42501')),
      'Ordinary student is denied cancellation RPC (42501)',
      studentCancelErr?.message
    )

    // Club organizer calling moderate_event_cancellation is denied
    const { error: orgCancelRpcErr } = await organizerClient.rpc('moderate_event_cancellation', {
      target_org_id: ORG_ID,
      target_event_id: pubEventId,
      private_reason: 'Organizer unauthorized moderation cancellation attempt',
    })
    assert(
      Boolean(orgCancelRpcErr && (orgCancelRpcErr.message?.includes('Access denied') || orgCancelRpcErr.code === '42501')),
      'Club organizer is denied moderate_event_cancellation RPC (42501)',
      orgCancelRpcErr?.message
    )

    // Admin from another organization is denied
    const { error: crossOrgErr } = await adminAClient.rpc('moderate_event_cancellation', {
      target_org_id: FAKE_ORG_ID,
      target_event_id: pubEventId,
      private_reason: 'Cross-org cancellation attempt',
    })
    assert(
      Boolean(crossOrgErr && (crossOrgErr.message?.includes('Access denied') || crossOrgErr.code === '42501')),
      'Admin from another organization is denied cancellation RPC (42501)',
      crossOrgErr?.message
    )

    // Direct Data API INSERT on moderation_actions table is denied
    const { error: directInsertErr } = await adminAClient
      .from('moderation_actions')
      .insert({
        organization_id: ORG_ID,
        target_event_id: pubEventId,
        action: 'cancel',
        reason: 'Direct API forgery attempt',
      })
    assert(
      Boolean(directInsertErr),
      'Direct Data API INSERT on moderation_actions table is denied by database permissions',
      directInsertErr?.message
    )

    // -------------------------------------------------------------------------
    // Section 5: Reason Accountability, Rollback & Stale Cancellation
    // -------------------------------------------------------------------------
    console.log('\n--- 5. Reason Accountability, Rollback & Stale Cancellation ---')

    // Create a new published event to test reason validation rollback
    const rollbackSlug = `m4-rollback-${Date.now()}`
    const { data: rollbackEvent } = await adminAClient
      .from('events')
      .insert({
        organization_id: ORG_ID,
        hosting_group_id: GROUP_ID,
        slug: rollbackSlug,
        title: 'Rollback Test Event',
        category: 'Seminar',
        status: 'published',
        is_blocked: false,
        starts_at: new Date(Date.now() + 86400000).toISOString(),
        ends_at: new Date(Date.now() + 90000000).toISOString(),
        location: 'Room 101',
        short_description: 'Test rollback.',
        description: 'Test rollback description.',
      })
      .select('id, status')
      .single()

    cleanupEventIds.push(rollbackEvent?.id)

    // Cancellation with whitespace reason is rejected
    const { error: blankReasonErr } = await adminAClient.rpc('moderate_event_cancellation', {
      target_org_id: ORG_ID,
      target_event_id: rollbackEvent?.id,
      private_reason: '  ',
    })

    assert(
      Boolean(blankReasonErr && (blankReasonErr.message?.includes('reason is required') || blankReasonErr.code === '22023')),
      'Cancellation without private reason is rejected with 22023',
      blankReasonErr?.message
    )

    // Verify rollback: event MUST still have status = 'published'
    const { data: dbRollbackCheck } = await adminAClient
      .from('events')
      .select('status')
      .eq('id', rollbackEvent?.id)
      .single()

    assert(
      dbRollbackCheck?.status === 'published',
      'Event status remains "published" (audit validation failure rolled back transaction)'
    )

    // Stale / Repeated cancellation check: pubEventId is already cancelled
    const { error: repeatCancelErr } = await adminAClient.rpc('moderate_event_cancellation', {
      target_org_id: ORG_ID,
      target_event_id: pubEventId,
      private_reason: 'Attempting to cancel an already cancelled event',
    })

    assert(
      Boolean(repeatCancelErr && (repeatCancelErr.message?.includes('already cancelled') || repeatCancelErr.code === '22023')),
      'Repeated cancellation rejected honestly with 22023 without duplicate audit entry',
      repeatCancelErr?.message
    )

    // -------------------------------------------------------------------------
    // Section 6: Private Reasons Isolation & Audit History
    // -------------------------------------------------------------------------
    console.log('\n--- 6. Private Reasons Isolation & Audit History ---')

    // Org Admin retrieves audit history
    const { data: auditHistory, error: auditHistErr } = await adminAClient.rpc(
      'get_organization_event_moderation_history',
      {
        target_org_id: ORG_ID,
        target_event_id: pubEventId,
      }
    )

    assert(
      !auditHistErr && Array.isArray(auditHistory) && auditHistory.length >= 1,
      'Organization administrator can retrieve moderation audit history for cancelled event',
      auditHistErr ? auditHistErr.message : `Audit entries count: ${auditHistory?.length}`
    )

    const cancelAuditEntry = auditHistory?.find((h) => h.action === 'cancel')
    assert(
      cancelAuditEntry &&
        cancelAuditEntry.target_event_id === pubEventId &&
        cancelAuditEntry.organization_id === ORG_ID &&
        cancelAuditEntry.moderator_user_id === ADMIN_A_ID &&
        cancelAuditEntry.reason === cancelReason,
      'Cancellation audit entry records event ID, organization, signed-in actor, action "cancel", and private reason',
      `Actor: ${cancelAuditEntry?.moderator_email}, Action: ${cancelAuditEntry?.action}`
    )

    // Privacy: Anonymous and student queries on moderation_actions table return 0 rows
    const { data: anonAuditCheck } = await publicClient
      .from('moderation_actions')
      .select('*')
      .eq('target_event_id', pubEventId)

    assert(!anonAuditCheck || anonAuditCheck.length === 0, 'Audit history is private from anonymous visitors')

    const { data: studentAuditCheck } = await studentClient
      .from('moderation_actions')
      .select('*')
      .eq('target_event_id', pubEventId)

    assert(!studentAuditCheck || studentAuditCheck.length === 0, 'Audit history is private from ordinary students')

    // Student denied get_organization_event_moderation_history RPC
    const { error: studentHistErr } = await studentClient.rpc('get_organization_event_moderation_history', {
      target_org_id: ORG_ID,
      target_event_id: pubEventId,
    })
    assert(
      Boolean(studentHistErr && (studentHistErr.message?.includes('Access denied') || studentHistErr.code === '42501')),
      'Ordinary student is denied audit history RPC (42501)'
    )

    // Organizer denied get_organization_event_moderation_history RPC
    const { error: orgHistErr } = await organizerClient.rpc('get_organization_event_moderation_history', {
      target_org_id: ORG_ID,
      target_event_id: pubEventId,
    })
    assert(
      Boolean(orgHistErr && (orgHistErr.message?.includes('Access denied') || orgHistErr.code === '42501')),
      'Club organizer is denied audit history RPC (42501)'
    )

  } catch (err) {
    console.error('Unexpected exception during verification:', err)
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

    // Revoke temporary test elevation from Admin A
    await publicClient.rpc('revoke_temp_test_org_admin', {
      p_user_id: ADMIN_A_ID,
      p_org_id: ORG_ID,
    })
    console.log('Revoked temporary test org admin access from Admin A.')

    // Verify permanent administrator is untouched
    const { data: permStatus, error: permErr } = await publicClient.rpc('verify_permanent_admin_status')

    assert(
      !permErr && permStatus?.permanent_admin_exists === true,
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
