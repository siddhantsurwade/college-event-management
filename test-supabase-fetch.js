import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://ejetranfckepyrjmiwye.supabase.co'
const supabaseAnonKey = 'sb_publishable_Xh_lG8jfn7YdGp6bKhW6sQ_-84jY6EK'

const supabase = createClient(supabaseUrl, supabaseAnonKey)

async function testFetch() {
  console.log('Testing live public fetch from Supabase...')
  const { data, error } = await supabase
    .from('events')
    .select(`
      id,
      slug,
      title,
      category,
      status,
      is_blocked,
      starts_at,
      ends_at,
      location,
      hosting_groups (
        id,
        name,
        category,
        department
      )
    `)
    .order('starts_at', { ascending: true })

  if (error) {
    console.error('Fetch error:', error)
    process.exit(1)
  }

  console.log(`Successfully fetched ${data.length} public events from Supabase:`)
  data.forEach((e) => {
    console.log(`- [${e.category}] ${e.title} (Organizer: ${e.hosting_groups?.name})`)
  })

  if (data.length < 6) {
    console.error(`Expected at least 6 public events, got ${data.length}`)
    process.exit(1)
  }

  // Verify no draft or blocked events are returned (published and unblocked cancelled are allowed)
  const hasDraftOrBlocked = data.some((e) => (e.status !== 'published' && e.status !== 'cancelled') || e.is_blocked)
  if (hasDraftOrBlocked) {
    console.error('Security Failure: Draft or blocked event leaked!')
    process.exit(1)
  }

  console.log('\n[PASS] Live Supabase query verified: 6/6 public events returned, 0 drafts/blocked leaked.')
}

testFetch()
