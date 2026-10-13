import { createClient } from '@supabase/supabase-js'

const supabaseUrl =
  (typeof import.meta !== 'undefined' && import.meta.env?.VITE_SUPABASE_URL) ||
  'https://ejetranfckepyrjmiwye.supabase.co'
const supabaseAnonKey =
  (typeof import.meta !== 'undefined' && import.meta.env?.VITE_SUPABASE_ANON_KEY) ||
  'sb_publishable_Xh_lG8jfn7YdGp6bKhW6sQ_-84jY6EK'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

/**
 * Format starts_at and ends_at timestamps to readable Indian Standard Time string
 */
export function formatEventSchedule(startsAtStr, endsAtStr) {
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
 */
export function getCategoryDesign(category) {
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
    case 'Cultural':
      return {
        badgeColor: 'bg-amber-100 text-amber-800 border-amber-200',
        themeGradient: 'from-amber-600 to-orange-700',
      }
    case 'Seminar':
      return {
        badgeColor: 'bg-teal-100 text-teal-800 border-teal-200',
        themeGradient: 'from-teal-600 to-cyan-700',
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
    organizationId: row.organization_id,
    hostingGroupId: row.hosting_group_id,
    category: row.category,
    status: row.status,
    isBlocked: Boolean(row.is_blocked),
    organizer: hostingGroup?.name || row.hosting_groups?.name || 'Campus Organization',
    organizerSubtitle: hostingGroup
      ? `${hostingGroup.category || ''} • ${hostingGroup.department || ''}`
      : row.hosting_groups
      ? `${row.hosting_groups.category || ''} • ${row.hosting_groups.department || ''}`
      : '',
    facultyCoordinator: row.faculty_coordinator || null,
    studentLead: row.student_lead || null,
    date: schedule.date,
    time: schedule.time,
    isoDate: row.starts_at,
    startsAt: row.starts_at,
    endsAt: row.ends_at,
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
    createdAt: row.created_at,
  }
}

/**
 * Fetches all published, unblocked events from Supabase.
 * Returns honest error without falling back to demo data.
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
      console.error('[CampusPulse] Supabase fetch error:', error.message)
      return { events: [], error: error.message }
    }

    if (!data || data.length === 0) {
      return { events: [], error: null }
    }

    const normalized = data.map((row) => normalizeDatabaseEvent(row, row.hosting_groups))
    return { events: normalized, error: null }
  } catch (err) {
    console.error('[CampusPulse] Network exception:', err)
    return { events: [], error: err.message || 'Failed to connect to Supabase' }
  }
}

/* =========================================================================
   AUTH & SESSION HELPERS
   ========================================================================= */

export async function signInWithEmail(email, password) {
  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    })
    if (error) return { user: null, session: null, error: error.message }
    return { user: data.user, session: data.session, error: null }
  } catch (err) {
    return { user: null, session: null, error: err.message || 'Login failed' }
  }
}

export async function signOutUser() {
  try {
    const { error } = await supabase.auth.signOut()
    if (error) return { error: error.message }
    return { error: null }
  } catch (err) {
    return { error: err.message || 'Sign out failed' }
  }
}

export async function requestPasswordReset(email) {
  try {
    const redirectUrl = typeof window !== 'undefined'
      ? `${window.location.origin}/#reset-password`
      : undefined

    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: redirectUrl,
    })
    if (error) return { error: error.message }
    return { error: null }
  } catch (err) {
    return { error: err.message || 'Failed to send reset link' }
  }
}

export async function updateUserPassword(newPassword) {
  try {
    const { data, error } = await supabase.auth.updateUser({
      password: newPassword,
    })
    if (error) return { user: null, error: error.message }
    return { user: data.user, error: null }
  } catch (err) {
    return { user: null, error: err.message || 'Failed to update password' }
  }
}

export async function getCurrentUserSession() {
  try {
    const { data, error } = await supabase.auth.getSession()
    if (error) return { session: null, user: null, error: error.message }
    return { session: data.session, user: data.session?.user || null, error: null }
  } catch (err) {
    return { session: null, user: null, error: err.message }
  }
}

/**
 * Fetches the organizer's administrative profile and authorized groups.
 * RLS enforces that users can only read their own assignment records.
 */
export async function fetchOrganizerProfile(userId) {
  if (!userId) {
    return { isAuthorized: false, isOrgAdmin: false, groups: [], error: null }
  }

  try {
    // 1. Check organization_admins table
    const { data: orgData, error: orgErr } = await supabase
      .from('organization_admins')
      .select('id, organization_id, role')
      .eq('user_id', userId)

    if (orgErr) {
      console.error('[CampusPulse] Error checking org admin:', orgErr.message)
    }

    const isOrgAdmin = Boolean(orgData && orgData.length > 0)
    const orgId = orgData?.[0]?.organization_id || null

    // 2. Fetch group admin memberships
    const { data: groupData, error: groupErr } = await supabase
      .from('group_admins')
      .select(`
        id,
        organization_id,
        hosting_group_id,
        role,
        hosting_groups (
          id,
          organization_id,
          name,
          category,
          department
        )
      `)
      .eq('user_id', userId)

    if (groupErr) {
      console.error('[CampusPulse] Error checking group admin:', groupErr.message)
    }

    let groups = []

    if (isOrgAdmin && orgId) {
      // If organization admin, they have authority over all hosting groups in that organization
      const { data: allGroups, error: allGroupsErr } = await supabase
        .from('hosting_groups')
        .select('id, organization_id, name, category, department')
        .eq('organization_id', orgId)
        .order('name', { ascending: true })

      if (!allGroupsErr && allGroups) {
        groups = allGroups.map((g) => ({
          ...g,
          role: 'Organization Admin',
        }))
      }
    } else if (groupData && groupData.length > 0) {
      // Club admin for specific groups
      groups = groupData
        .filter((ga) => Boolean(ga.hosting_groups))
        .map((ga) => ({
          id: ga.hosting_groups.id,
          organization_id: ga.hosting_groups.organization_id,
          name: ga.hosting_groups.name,
          category: ga.hosting_groups.category,
          department: ga.hosting_groups.department,
          role: ga.role,
        }))
    }

    const isAuthorized = groups.length > 0

    return {
      isAuthorized,
      isOrgAdmin,
      organizationId: orgId || groups[0]?.organization_id || null,
      groups,
      error: null,
    }
  } catch (err) {
    console.error('[CampusPulse] Failed to fetch organizer profile:', err)
    return {
      isAuthorized: false,
      isOrgAdmin: false,
      organizationId: null,
      groups: [],
      error: err.message || 'Failed to verify administrative authorization',
    }
  }
}

/**
 * Fetches all events (drafts, published, cancelled, blocked) for the organizer's managed groups.
 */
export async function fetchOrganizerDashboardEvents(managedGroupIds) {
  if (!managedGroupIds || managedGroupIds.length === 0) {
    return { events: [], error: null }
  }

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
      .in('hosting_group_id', managedGroupIds)
      .order('starts_at', { ascending: true })

    if (error) {
      return { events: [], error: error.message }
    }

    const normalized = (data || []).map((row) => normalizeDatabaseEvent(row, row.hosting_groups))
    return { events: normalized, error: null }
  } catch (err) {
    return { events: [], error: err.message || 'Failed to fetch dashboard events' }
  }
}

/**
 * Validates a web URL format (optional field, but if provided must be valid)
 */
export function isValidUrl(string) {
  if (!string || string.trim() === '') return true
  try {
    const url = new URL(string.trim())
    return url.protocol === 'http:' || url.protocol === 'https:'
  } catch {
    return false
  }
}

/**
 * Generate a clean URL-friendly slug from title
 */
export function generateEventSlug(title) {
  const base = (title || 'event')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
    .slice(0, 50)
  const randomSuffix = Math.random().toString(36).substring(2, 7)
  return `${base}-${randomSuffix}`
}

/**
 * Saves an event (insert if isNew, update if existing).
 * Security policies and triggers enforce that:
 * - The hosting_group_id must belong to a group the user administers.
 * - is_blocked cannot be set or cleared.
 * - Blocked events cannot be modified.
 */
export async function saveOrganizerEvent(eventPayload, isNew = false) {
  try {
    if (isNew) {
      const slug = eventPayload.slug || generateEventSlug(eventPayload.title)
      const record = {
        organization_id: eventPayload.organization_id,
        hosting_group_id: eventPayload.hosting_group_id,
        title: eventPayload.title.trim(),
        slug,
        category: eventPayload.category,
        status: eventPayload.status || 'draft',
        is_blocked: false,
        starts_at: eventPayload.starts_at,
        ends_at: eventPayload.ends_at,
        location: eventPayload.location.trim(),
        venue_type: eventPayload.venue_type || 'Campus Facility',
        short_description: eventPayload.short_description.trim(),
        description: eventPayload.description ? eventPayload.description.trim() : null,
        highlights: Array.isArray(eventPayload.highlights) ? eventPayload.highlights : [],
        registration_url: eventPayload.registration_url ? eventPayload.registration_url.trim() : null,
        registration_label: eventPayload.registration_label ? eventPayload.registration_label.trim() : null,
        faculty_coordinator: eventPayload.faculty_coordinator ? eventPayload.faculty_coordinator.trim() : null,
        student_lead: eventPayload.student_lead ? eventPayload.student_lead.trim() : null,
        capacity: eventPayload.capacity ? eventPayload.capacity.trim() : null,
        eligibility: eventPayload.eligibility ? eventPayload.eligibility.trim() : null,
      }

      const { data, error } = await supabase
        .from('events')
        .insert(record)
        .select()
        .single()

      if (error) return { event: null, error: error.message }
      return { event: data, error: null }
    } else {
      // Update existing
      const updatePayload = {
        title: eventPayload.title.trim(),
        category: eventPayload.category,
        status: eventPayload.status,
        starts_at: eventPayload.starts_at,
        ends_at: eventPayload.ends_at,
        location: eventPayload.location.trim(),
        venue_type: eventPayload.venue_type || 'Campus Facility',
        short_description: eventPayload.short_description.trim(),
        description: eventPayload.description ? eventPayload.description.trim() : null,
        highlights: Array.isArray(eventPayload.highlights) ? eventPayload.highlights : [],
        registration_url: eventPayload.registration_url ? eventPayload.registration_url.trim() : null,
        registration_label: eventPayload.registration_label ? eventPayload.registration_label.trim() : null,
        faculty_coordinator: eventPayload.faculty_coordinator ? eventPayload.faculty_coordinator.trim() : null,
        student_lead: eventPayload.student_lead ? eventPayload.student_lead.trim() : null,
        capacity: eventPayload.capacity ? eventPayload.capacity.trim() : null,
        eligibility: eventPayload.eligibility ? eventPayload.eligibility.trim() : null,
      }

      const { data, error } = await supabase
        .from('events')
        .update(updatePayload)
        .eq('id', eventPayload.id)
        .select()

      if (error) {
        if (error.code === 'PGRST116' || error.message?.includes('coerce')) {
          return {
            event: null,
            error: 'This event is unavailable or you no longer have permission to edit it.',
            zeroRows: true,
          }
        }
        return { event: null, error: error.message, zeroRows: false }
      }

      if (!data || data.length === 0) {
        return {
          event: null,
          error: 'This event is unavailable or you no longer have permission to edit it.',
          zeroRows: true,
        }
      }

      return { event: data[0], error: null }
    }
  } catch (err) {
    return { event: null, error: err.message || 'Failed to save event' }
  }
}

/**
 * Changes status of an event to 'published'
 */
export async function publishEvent(eventId) {
  try {
    const { data, error } = await supabase
      .from('events')
      .update({ status: 'published' })
      .eq('id', eventId)
      .select()

    if (error) {
      if (error.code === 'PGRST116' || error.message?.includes('coerce')) {
        return { error: 'This event is unavailable or you no longer have permission to edit it.' }
      }
      return { error: error.message }
    }
    if (!data || data.length === 0) {
      return { error: 'This event is unavailable or you no longer have permission to edit it.' }
    }
    return { error: null }
  } catch (err) {
    return { error: err.message || 'Error publishing event.' }
  }
}

/**
 * Unpublishes an event back to 'draft'
 */
export async function unpublishEvent(eventId) {
  try {
    const { data, error } = await supabase
      .from('events')
      .update({ status: 'draft' })
      .eq('id', eventId)
      .select()

    if (error) {
      if (error.code === 'PGRST116' || error.message?.includes('coerce')) {
        return { error: 'This event is unavailable or you no longer have permission to edit it.' }
      }
      return { error: error.message }
    }
    if (!data || data.length === 0) {
      return { error: 'This event is unavailable or you no longer have permission to edit it.' }
    }
    return { error: null }
  } catch (err) {
    return { error: err.message || 'Error unpublishing event.' }
  }
}

/**
 * Cancels an event ('cancelled' status)
 */
export async function cancelEvent(eventId) {
  try {
    const { data, error } = await supabase
      .from('events')
      .update({ status: 'cancelled' })
      .eq('id', eventId)
      .select()

    if (error) {
      if (error.code === 'PGRST116' || error.message?.includes('coerce')) {
        return { error: 'This event is unavailable or you no longer have permission to edit it.' }
      }
      return { error: error.message }
    }
    if (!data || data.length === 0) {
      return { error: 'This event is unavailable or you no longer have permission to edit it.' }
    }
    return { error: null }
  } catch (err) {
    return { error: err.message || 'Error cancelling event.' }
  }
}

/**
 * Fetches read-only college administrator panel data (organization details,
 * hosting groups, organizer assignments, and event statistics).
 * Database enforces that only organization admins of target_org_id can execute this.
 */
export async function fetchCollegeAdminPanelData(organizationId) {
  if (!organizationId) {
    return { data: null, error: 'Organization ID is required.' }
  }

  try {
    const { data, error } = await supabase.rpc('get_organization_admin_panel_data', {
      target_org_id: organizationId,
    })

    if (error) {
      return { data: null, error: error.message }
    }

    return { data, error: null }
  } catch (err) {
    return { data: null, error: err.message || 'Failed to load college administrator panel.' }
  }
}

/**
 * Look up an existing confirmed account by exact email.
 * Database security function enforces that only organization admins of target_org_id can execute this.
 * Returns only necessary identity information (id, email, email_confirmed_at, created_at).
 */
export async function findConfirmedUserByEmail(organizationId, email) {
  if (!organizationId) {
    return { user: null, error: 'Organization ID is required.' }
  }
  const cleanEmail = (email || '').trim()
  if (!cleanEmail) {
    return { user: null, error: 'Please enter an email address to search.' }
  }

  try {
    const { data, error } = await supabase.rpc('find_confirmed_user_by_exact_email', {
      target_org_id: organizationId,
      search_email: cleanEmail,
    })

    if (error) {
      return { user: null, error: error.message }
    }

    if (!data) {
      return { user: null, error: `No confirmed account found with email "${cleanEmail}".` }
    }

    return { user: data, error: null }
  } catch (err) {
    return { user: null, error: err.message || 'Failed to lookup account.' }
  }
}

/**
 * Assigns an organizer to a hosting group within the organization.
 * Database enforces organization admin caller check, valid role constraint ('lead' or 'coordinator'),
 * hosting group bounds, confirmed user check, and duplicate assignment prevention.
 */
export async function assignGroupOrganizer({ organizationId, groupId, userId, role }) {
  if (!organizationId || !groupId || !userId || !role) {
    return { data: null, error: 'Organization ID, hosting group, user, and role are all required.' }
  }

  try {
    const { data, error } = await supabase.rpc('assign_group_organizer', {
      target_org_id: organizationId,
      target_group_id: groupId,
      target_user_id: userId,
      target_role: role,
    })

    if (error) {
      return { data: null, error: error.message }
    }

    return { data, error: null }
  } catch (err) {
    return { data: null, error: err.message || 'Failed to assign organizer.' }
  }
}

/**
 * Revokes a group organizer assignment.
 * Database enforces organization admin caller check and deletes only that group assignment record.
 * Preserves the user account, other memberships, and events.
 */
export async function revokeGroupOrganizer({ organizationId, assignmentId }) {
  if (!organizationId || !assignmentId) {
    return { data: null, error: 'Organization ID and assignment ID are required.' }
  }

  try {
    const { data, error } = await supabase.rpc('revoke_group_organizer', {
      target_org_id: organizationId,
      target_assignment_id: assignmentId,
    })

    if (error) {
      return { data: null, error: error.message }
    }

    return { data, error: null }
  } catch (err) {
    return { data: null, error: err.message || 'Failed to revoke organizer assignment.' }
  }
}

/**
 * Fetches all events in the organization for moderation purposes (including blocked, drafts, etc.).
 * Strictly accessible only to organization administrators.
 */
export async function fetchOrganizationModerationEvents(organizationId) {
  if (!organizationId) {
    return { events: [], error: 'Organization ID is required.' }
  }

  try {
    const { data, error } = await supabase.rpc('get_organization_events_for_moderation', {
      target_org_id: organizationId,
    })

    if (error) {
      return { events: [], error: error.message }
    }

    return { events: data || [], error: null }
  } catch (err) {
    return { events: [], error: err.message || 'Failed to fetch events for moderation.' }
  }
}

/**
 * Blocks or unblocks an event with private moderation reason and audit trail.
 * Enforces organization admin authorization, validates action ('block' or 'unblock'),
 * and atomically updates the event and records an audit row in moderation_actions.
 */
export async function moderateEventBlockStatus({ organizationId, eventId, action, reason }) {
  if (!organizationId || !eventId || !action) {
    return { data: null, error: 'Organization ID, Event ID, and action are required.' }
  }

  const cleanReason = (reason || '').trim()
  if (cleanReason.length < 3) {
    return { data: null, error: 'A private moderation reason is required (minimum 3 characters).' }
  }

  try {
    const { data, error } = await supabase.rpc('moderate_event_block_status', {
      target_org_id: organizationId,
      target_event_id: eventId,
      moderation_action: action,
      private_reason: cleanReason,
    })

    if (error) {
      return { data: null, error: error.message }
    }

    return { data, error: null }
  } catch (err) {
    return { data: null, error: err.message || 'Failed to execute moderation action.' }
  }
}

/**
 * Cancels an event on behalf of an organization administrator.
 * Enforces organization admin authorization, requires a mandatory private reason,
 * updates status = 'cancelled' while preserving event content and block state,
 * and atomically records an audit entry in moderation_actions.
 */
export async function moderateEventCancellation({ organizationId, eventId, privateReason }) {
  if (!organizationId || !eventId) {
    return { data: null, error: 'Organization ID and Event ID are required.' }
  }

  const cleanReason = (privateReason || '').trim()
  if (cleanReason.length < 3) {
    return { data: null, error: 'A private cancellation reason is required (minimum 3 characters).' }
  }

  try {
    const { data, error } = await supabase.rpc('moderate_event_cancellation', {
      target_org_id: organizationId,
      target_event_id: eventId,
      private_reason: cleanReason,
    })

    if (error) {
      return { data: null, error: error.message }
    }

    return { data, error: null }
  } catch (err) {
    return { data: null, error: err.message || 'Failed to cancel event.' }
  }
}

/**
 * Fetches the private moderation audit history for an event or the whole organization.
 * Strictly accessible only to organization administrators.
 */
export async function fetchEventModerationHistory({ organizationId, eventId = null }) {
  if (!organizationId) {
    return { history: [], error: 'Organization ID is required.' }
  }

  try {
    const { data, error } = await supabase.rpc('get_organization_event_moderation_history', {
      target_org_id: organizationId,
      target_event_id: eventId,
    })

    if (error) {
      return { history: [], error: error.message }
    }

    return { history: data || [], error: null }
  } catch (err) {
    return { history: [], error: err.message || 'Failed to fetch moderation history.' }
  }
}



