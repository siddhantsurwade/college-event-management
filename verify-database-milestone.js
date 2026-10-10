import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://ejetranfckepyrjmiwye.supabase.co'
const supabaseAnonKey = 'sb_publishable_Xh_lG8jfn7YdGp6bKhW6sQ_-84jY6EK'

const publicClient = createClient(supabaseUrl, supabaseAnonKey)

console.log('=================================================================')
console.log('CAMPUSPULSE DATABASE MILESTONE COMPREHENSIVE VERIFICATION')
console.log('=================================================================\n')

async function runChecks() {
  let passed = 0
  let failed = 0

  function recordResult(success, title, details) {
    if (success) {
      passed++
      console.log(`[PASS] ${title}`)
      if (details) console.log(`       Details: ${details}`)
    } else {
      failed++
      console.error(`[FAIL] ${title}`)
      if (details) console.error(`       Error: ${details}`)
    }
  }

  // ---------------------------------------------------------------------------
  // Check 1: Public client direct ID retrieval of draft and blocked events
  // ---------------------------------------------------------------------------
  console.log('--- Check 1: Direct ID Retrieval of Draft & Blocked Events ---')
  const draftId = 'c0000000-0000-0000-0000-000000000098'
  const draftSlug = 'unapproved-draft-seminar-2026'
  const blockedId = 'c0000000-0000-0000-0000-000000000099'
  const blockedSlug = 'policy-violating-gathering-2026'

  // Attempt direct ID query for draft event
  const { data: draftById, error: draftIdErr } = await publicClient
    .from('events')
    .select('id, title, status, is_blocked')
    .eq('id', draftId)

  recordResult(
    !draftIdErr && Array.isArray(draftById) && draftById.length === 0,
    'Draft event cannot be retrieved by direct UUID query using public client',
    `Query returned ${draftById ? draftById.length : 0} rows (expected 0)`
  )

  // Attempt direct slug query for draft event
  const { data: draftBySlug, error: draftSlugErr } = await publicClient
    .from('events')
    .select('id, title, status, is_blocked')
    .eq('slug', draftSlug)

  recordResult(
    !draftSlugErr && Array.isArray(draftBySlug) && draftBySlug.length === 0,
    'Draft event cannot be retrieved by slug query using public client',
    `Query returned ${draftBySlug ? draftBySlug.length : 0} rows (expected 0)`
  )

  // Attempt direct ID query for blocked event
  const { data: blockedById, error: blockedIdErr } = await publicClient
    .from('events')
    .select('id, title, status, is_blocked')
    .eq('id', blockedId)

  recordResult(
    !blockedIdErr && Array.isArray(blockedById) && blockedById.length === 0,
    'Blocked event cannot be retrieved by direct UUID query using public client',
    `Query returned ${blockedById ? blockedById.length : 0} rows (expected 0)`
  )

  // Attempt direct slug query for blocked event
  const { data: blockedBySlug, error: blockedSlugErr } = await publicClient
    .from('events')
    .select('id, title, status, is_blocked')
    .eq('slug', blockedSlug)

  recordResult(
    !blockedSlugErr && Array.isArray(blockedBySlug) && blockedBySlug.length === 0,
    'Blocked event cannot be retrieved by slug query using public client',
    `Query returned ${blockedBySlug ? blockedBySlug.length : 0} rows (expected 0)`
  )

  // ---------------------------------------------------------------------------
  // Check 2: Browser/Visitor writes (INSERT, UPDATE, DELETE) denied
  // ---------------------------------------------------------------------------
  console.log('\n--- Check 2: Visitor Write Protection (INSERT, UPDATE, DELETE) ---')

  // Attempt INSERT on events
  const { error: insertErr } = await publicClient
    .from('events')
    .insert({
      organization_id: 'a0000000-0000-0000-0000-000000000001',
      hosting_group_id: 'b0000000-0000-0000-0000-000000000001',
      slug: 'unauthorized-insert-test',
      title: 'Unauthorized Event',
      category: 'Workshops',
      starts_at: new Date().toISOString(),
      ends_at: new Date().toISOString(),
      location: 'Auditorium',
      short_description: 'Test',
      description: 'Test'
    })

  recordResult(
    Boolean(insertErr && (insertErr.code === '42501' || insertErr.message.includes('permission denied'))),
    'Visitor INSERT on events is denied with permission error',
    `Error code: ${insertErr?.code}, Message: ${insertErr?.message}`
  )

  // Attempt UPDATE on events
  const { error: updateErr } = await publicClient
    .from('events')
    .update({ title: 'Tampered Title' })
    .eq('id', 'c0000000-0000-0000-0000-000000000001')

  recordResult(
    Boolean(updateErr && (updateErr.code === '42501' || updateErr.message.includes('permission denied'))),
    'Visitor UPDATE on events is denied with permission error',
    `Error code: ${updateErr?.code}, Message: ${updateErr?.message}`
  )

  // Attempt DELETE on events
  const { error: deleteErr } = await publicClient
    .from('events')
    .delete()
    .eq('id', 'c0000000-0000-0000-0000-000000000001')

  recordResult(
    Boolean(deleteErr && (deleteErr.code === '42501' || deleteErr.message.includes('permission denied'))),
    'Visitor DELETE on events is denied with permission error',
    `Error code: ${deleteErr?.code}, Message: ${deleteErr?.message}`
  )

  // Attempt INSERT on organizations
  const { error: orgInsertErr } = await publicClient
    .from('organizations')
    .insert({ slug: 'rogue-org', name: 'Rogue Org' })

  recordResult(
    Boolean(orgInsertErr && (orgInsertErr.code === '42501' || orgInsertErr.message.includes('permission denied'))),
    'Visitor INSERT on organizations is denied with permission error',
    `Error code: ${orgInsertErr?.code}, Message: ${orgInsertErr?.message}`
  )

  // Attempt INSERT on hosting_groups
  const { error: groupInsertErr } = await publicClient
    .from('hosting_groups')
    .insert({
      organization_id: 'a0000000-0000-0000-0000-000000000001',
      slug: 'rogue-group',
      name: 'Rogue Group',
      category: 'Club'
    })

  recordResult(
    Boolean(groupInsertErr && (groupInsertErr.code === '42501' || groupInsertErr.message.includes('permission denied'))),
    'Visitor INSERT on hosting_groups is denied with permission error',
    `Error code: ${groupInsertErr?.code}, Message: ${groupInsertErr?.message}`
  )

  // ---------------------------------------------------------------------------
  // Check 3: Admin assignments and moderation records are private
  // ---------------------------------------------------------------------------
  console.log('\n--- Check 3: Privacy of Admin Assignments & Moderation Records ---')

  const { data: _orgAdmins, error: orgAdminErr } = await publicClient
    .from('organization_admins')
    .select('*')

  recordResult(
    Boolean(orgAdminErr && (orgAdminErr.code === '42501' || orgAdminErr.message.includes('permission denied'))),
    'organization_admins table is private and blocked from public client',
    `Error code: ${orgAdminErr?.code}, Message: ${orgAdminErr?.message}`
  )

  const { data: _groupAdmins, error: groupAdminErr } = await publicClient
    .from('group_admins')
    .select('*')

  recordResult(
    Boolean(groupAdminErr && (groupAdminErr.code === '42501' || groupAdminErr.message.includes('permission denied'))),
    'group_admins table is private and blocked from public client',
    `Error code: ${groupAdminErr?.code}, Message: ${groupAdminErr?.message}`
  )

  const { data: _modActions, error: modActionsErr } = await publicClient
    .from('moderation_actions')
    .select('*')

  recordResult(
    Boolean(modActionsErr && (modActionsErr.code === '42501' || modActionsErr.message.includes('permission denied'))),
    'moderation_actions table is private and blocked from public client',
    `Error code: ${modActionsErr?.code}, Message: ${modActionsErr?.message}`
  )

  // ---------------------------------------------------------------------------
  // Summary
  // ---------------------------------------------------------------------------
  console.log('\n=================================================================')
  console.log(`CLIENT SECURITY VERIFICATION RESULTS: ${passed} PASSED, ${failed} FAILED`)
  console.log('=================================================================')

  if (failed > 0) {
    process.exit(1)
  }
}

runChecks()
