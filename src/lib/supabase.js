import { createClient } from '@supabase/supabase-js'
import { DEMO_EVENTS } from '../data/events'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://ejetranfckepyrjmiwye.supabase.co'
const supabaseAnonKey =
  import.meta.env.VITE_SUPABASE_ANON_KEY ||
  'sb_publishable_Xh_lG8jfn7YdGp6bKhW6sQ_-84jY6EK'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

/**
 * Format starts_at and ends_at timestamps to readable Indian Standard Time string
 */
function formatEventSchedule(startsAtStr, endsAtStr) {
  try {
    const start = new Date(startsAtStr)
    const end = new Date(endsAtStr)

    const dateOptions = {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      timeZone: 'Asia/Kolkata',
    }
    const timeOptions = {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
      timeZone: 'Asia/Kolkata',
    }

    const dateFormatted = new Intl.DateTimeFormat('en-IN', dateOptions).format(start)
    const startTimeFormatted = new Intl.DateTimeFormat('en-IN', timeOptions).format(start)
    const endTimeFormatted = new Intl.DateTimeFormat('en-IN', timeOptions).format(end)

    return {
      date: dateFormatted,
      time: `${startTimeFormatted} – ${endTimeFormatted} IST`,
    }
  } catch {
    return {
      date: startsAtStr || '',
      time: endsAtStr ? `${startsAtStr} – ${endsAtStr}` : '',
    }
  }
}

/**
 * Map category to frontend visual design tokens (colors and badges)
 * Keeps visual styling logic in the frontend rather than stored in DB.
 */
function getCategoryDesign(category) {
  switch (category) {
    case 'Workshops':
      return {
        badgeColor: 'bg-blue-100 text-blue-800 border-blue-200',
        themeGradient: 'from-blue-600 to-indigo-700',
      }
    case 'NSS Volunteering':
      return {
        badgeColor: 'bg-rose-100 text-rose-800 border-rose-200',
        themeGradient: 'from-rose-600 to-red-700',
      }
    case 'Sports':
      return {
        badgeColor: 'bg-emerald-100 text-emerald-800 border-emerald-200',
        themeGradient: 'from-emerald-600 to-teal-700',
      }
    case 'Technical Fest':
      return {
        badgeColor: 'bg-purple-100 text-purple-800 border-purple-200',
        themeGradient: 'from-purple-600 to-violet-800',
      }
    default:
      return {
        badgeColor: 'bg-slate-100 text-slate-800 border-slate-200',
        themeGradient: 'from-slate-600 to-indigo-700',
      }
  }
}

/**
 * Normalizes a raw Supabase database row into the format expected by React components
 */
export function normalizeDatabaseEvent(row, hostingGroup) {
  const schedule = formatEventSchedule(row.starts_at, row.ends_at)
  const design = getCategoryDesign(row.category)

  return {
    id: row.slug || row.id,
    uuid: row.id,
    slug: row.slug,
    title: row.title,
    category: row.category,
    organizer: hostingGroup?.name || row.hosting_groups?.name || 'Campus Organization',
    organizerSubtitle: hostingGroup
      ? `${hostingGroup.category} • ${hostingGroup.department || ''}`
      : row.hosting_groups
      ? `${row.hosting_groups.category} • ${row.hosting_groups.department || ''}`
      : '',
    facultyCoordinator: row.faculty_coordinator || null,
    studentLead: row.student_lead || null,
    date: schedule.date,
    time: schedule.time,
    isoDate: row.starts_at,
    location: row.location,
    venueType: row.venue_type || 'Campus Facility',
    capacity: row.capacity || 'Open Registration',
    eligibility: row.eligibility || 'Open to all students',
    shortDescription: row.short_description,
    description: row.description,
    highlights: Array.isArray(row.highlights) ? row.highlights : [],
    prerequisites: row.prerequisites || 'None',
    registrationUrl: row.registration_url || null,
    registrationLabel: row.registration_label || null,
    isExternal: Boolean(row.registration_url),
    isDemo: row.is_demo,
    badgeColor: design.badgeColor,
    themeGradient: design.themeGradient,
  }
}

/**
 * Fetches all published, unblocked events from Supabase.
 * Gracefully falls back to local DEMO_EVENTS if offline or if fetch fails.
 */
export async function fetchLiveEvents() {
  try {
    const { data, error } = await supabase
      .from('events')
      .select(`
        *,
        hosting_groups (
          id,
          name,
          category,
          department
        )
      `)
      .order('starts_at', { ascending: true })

    if (error) {
      console.warn('[CampusPulse] Supabase fetch error, using fallback demo data:', error.message)
      return { events: DEMO_EVENTS, isLive: false, error: error.message }
    }

    if (!data || data.length === 0) {
      return { events: [], isLive: true, error: null }
    }

    const normalized = data.map((row) => normalizeDatabaseEvent(row, row.hosting_groups))
    return { events: normalized, isLive: true, error: null }
  } catch (err) {
    console.warn('[CampusPulse] Network exception, using fallback demo data:', err)
    return { events: DEMO_EVENTS, isLive: false, error: err.message }
  }
}
