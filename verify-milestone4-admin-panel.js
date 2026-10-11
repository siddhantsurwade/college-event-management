import { createClient } from '@supabase/supabase-js'
import { parseRoute } from './src/utils/useRouter.js'
import {
  signInWithEmail,
  signOutUser,
  fetchOrganizerProfile,
  fetchCollegeAdminPanelData,
} from './src/lib/supabase.js'

const supabaseUrl = 'https://ejetranfckepyrjmiwye.supabase.co'
const supabaseAnonKey = 'sb_publishable_Xh_lG8jfn7YdGp6bKhW6sQ_-84jY6EK'

const ORG_ID = 'a0000000-0000-0000-0000-000000000001'
const FAKE_ORG_ID = 'a0000000-0000-0000-0000-999999999999'

const TEST_USERS = {
  adminA: { email: 'm3.test.admin.a@campus.edu', pass: 'AdminA_Pass_123!' },
  ordinary: { email: 'm3.test.student@campus.edu', pass: 'Student_Pass_123!' },
}

console.log('=================================================================')
console.log('MILESTONE 4 (PART 1): COLLEGE ADMIN PANEL VERIFICATION')
console.log('=================================================================\n')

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

async function runVerification() {
  // Mock window.location for hash routing tests
  global.window = {
    location: {
      hash: '',
      search: '',
      pathname: '/',
      origin: 'http://localhost:5173',
    },
    scrollTo: () => {},
  }

  // --- 1. Router Route Parsing ---
  console.log('--- 1. Route Parsing for Administrator Panel ---')
  window.location.hash = '#/admin'
  const routeAdmin = parseRoute()
  assert(routeAdmin.route === 'admin', 'Hash #/admin resolves to route "admin"')

  window.location.hash = '#/admin/groups'
  const routeAdminGroups = parseRoute()
  assert(routeAdminGroups.route === 'admin', 'Hash #/admin/groups resolves to route "admin"')

  // --- 2. Anonymous / Public Direct API Protection ---
  console.log('\n--- 2. Public / Anonymous Direct API Protection ---')
  await signOutUser()
  const anonClient = createClient(supabaseUrl, supabaseAnonKey)

  const { error: anonRpcErr } = await anonClient.rpc(
    'get_organization_admin_panel_data',
    { target_org_id: ORG_ID }
  )
  assert(
    Boolean(anonRpcErr && (anonRpcErr.code === '42501' || anonRpcErr.message.includes('Authentication required'))),
    'Anonymous RPC call to get_organization_admin_panel_data is blocked by database',
    anonRpcErr?.message || 'Unexpected success'
  )

  const { error: anonGaErr } = await anonClient
    .from('group_admins')
    .select('*')
  assert(
    Boolean(anonGaErr && anonGaErr.code === '42501'),
    'Anonymous direct SELECT on group_admins is denied by database RLS',
    anonGaErr?.message || 'Unexpected success'
  )

  // --- 3. Ordinary Student Direct API Protection ---
  console.log('\n--- 3. Ordinary Student Direct API & Role Protection ---')
  const studentLogin = await signInWithEmail(TEST_USERS.ordinary.email, TEST_USERS.ordinary.pass)
  assert(Boolean(studentLogin.user), 'Ordinary student signs in successfully')

  const studentProfile = await fetchOrganizerProfile(studentLogin.user.id)
  assert(
    studentProfile.isOrgAdmin === false && studentProfile.isAuthorized === false,
    'Ordinary student profile resolves isOrgAdmin: false and isAuthorized: false'
  )

  const studentPanelRes = await fetchCollegeAdminPanelData(ORG_ID)
  assert(
    Boolean(studentPanelRes.error && (studentPanelRes.error.includes('Access denied') || studentPanelRes.error.includes('42501'))),
    'Ordinary student is denied access to college admin panel data by database',
    studentPanelRes.error
  )

  const { data: studentGaData } = await createClient(supabaseUrl, supabaseAnonKey, {
    auth: { persistSession: false },
    global: { headers: { Authorization: `Bearer ${studentLogin.session.access_token}` } }
  }).from('group_admins').select('*')

  assert(
    Array.isArray(studentGaData) && studentGaData.length === 0,
    'Ordinary student direct SELECT on group_admins returns 0 rows (isolated by RLS)',
    `Returned ${studentGaData?.length || 0} rows`
  )

  await signOutUser()

  // --- 4. Club Organizer Direct API Protection ---
  console.log('\n--- 4. Club Organizer Direct API & Assignment Isolation ---')
  const adminALogin = await signInWithEmail(TEST_USERS.adminA.email, TEST_USERS.adminA.pass)
  assert(Boolean(adminALogin.user), 'Club Organizer (Admin A) signs in successfully')

  const adminAProfile = await fetchOrganizerProfile(adminALogin.user.id)
  assert(
    adminAProfile.isOrgAdmin === false && adminAProfile.isAuthorized === true,
    'Club Organizer profile resolves isOrgAdmin: false and isAuthorized: true'
  )
  assert(
    adminAProfile.groups.length >= 1,
    `Club Organizer has authorized group access (${adminAProfile.groups[0]?.name})`
  )

  const adminAPanelRes = await fetchCollegeAdminPanelData(ORG_ID)
  assert(
    Boolean(adminAPanelRes.error && (adminAPanelRes.error.includes('Access denied') || adminAPanelRes.error.includes('42501'))),
    'Club Organizer is denied access to college admin panel data by database',
    adminAPanelRes.error
  )

  const adminAClient = createClient(supabaseUrl, supabaseAnonKey, {
    auth: { persistSession: false },
    global: { headers: { Authorization: `Bearer ${adminALogin.session.access_token}` } }
  })

  const { data: adminAGaData } = await adminAClient
    .from('group_admins')
    .select('*, hosting_groups(name)')

  assert(
    Array.isArray(adminAGaData) && adminAGaData.length === 1 && adminAGaData[0].user_id === adminALogin.user.id,
    'Club Organizer direct SELECT on group_admins returns ONLY their own assignment (cannot see others)',
    `Rows: ${adminAGaData?.length || 0}, Group: ${adminAGaData?.[0]?.hosting_groups?.name || 'N/A'}`
  )

  await signOutUser()

  // --- 5. Organization ID Parameter Validation & Isolation ---
  console.log('\n--- 5. Organization ID Parameter Validation & Isolation ---')
  const emptyOrgRes = await fetchCollegeAdminPanelData(null)
  assert(
    emptyOrgRes.error === 'Organization ID is required.',
    'fetchCollegeAdminPanelData validates required organization ID'
  )

  const fakeOrgRes = await fetchCollegeAdminPanelData(FAKE_ORG_ID)
  assert(
    Boolean(fakeOrgRes.error),
    'Cross-organization query for unauthorized organization ID is rejected by database',
    fakeOrgRes.error
  )

  // --- 6. Verified Database State for Pilot College ---
  console.log('\n--- 6. Public Organization Verification ---')
  const { data: orgData, error: orgErr } = await anonClient
    .from('organizations')
    .select('id, name')
    .eq('id', ORG_ID)
    .single()

  assert(!orgErr && orgData?.id === ORG_ID, `Pilot Organization "${orgData?.name}" exists in database`)

  const { data: groupsData, error: groupsErr } = await anonClient
    .from('hosting_groups')
    .select('id, name, category, department')
    .eq('organization_id', ORG_ID)

  assert(
    !groupsErr && Array.isArray(groupsData) && groupsData.length === 5,
    `All 5 hosting groups verified in pilot organization (got ${groupsData?.length || 0})`
  )

  console.log('\n=================================================================')
  console.log(`VERIFICATION SUMMARY: ${passed} PASSED, ${failed} FAILED`)
  console.log('=================================================================')

  if (failed > 0) process.exit(1)
}

runVerification().catch((err) => {
  console.error('Fatal verification error:', err)
  process.exit(1)
})
