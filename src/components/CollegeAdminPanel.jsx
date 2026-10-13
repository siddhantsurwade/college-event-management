import React, { useState, useEffect, useMemo } from 'react'
import {
  fetchCollegeAdminPanelData,
  findConfirmedUserByEmail,
  assignGroupOrganizer,
  revokeGroupOrganizer,
  fetchOrganizationModerationEvents,
  moderateEventBlockStatus,
  moderateEventCancellation,
  fetchEventModerationHistory,
} from '../lib/supabase'

export function CollegeAdminPanel({
  user,
  profile,
  onBackToDashboard,
  onBackToEvents,
  onSignOut,
}) {
  const [panelData, setPanelData] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [reloadTrigger, setReloadTrigger] = useState(0)

  // Navigation tab state: 'directory' (Clubs & Organizers) or 'moderation' (Event Moderation)
  const [activeAdminTab, setActiveAdminTab] = useState('directory')

  // Moderation state
  const [moderationEvents, setModerationEvents] = useState([])
  const [moderationSearch, setModerationSearch] = useState('')
  const [moderationStatusFilter, setModerationStatusFilter] = useState('all')
  const [moderationBlockFilter, setModerationBlockFilter] = useState('all')
  const [moderationGroupFilter, setModerationGroupFilter] = useState('all')

  // Block / Unblock Modal state
  const [moderationModalData, setModerationModalData] = useState(null) // { event, action: 'block' | 'unblock' }
  const [moderationReason, setModerationReason] = useState('')
  const [isSubmittingModeration, setIsSubmittingModeration] = useState(false)
  const [moderationModalError, setModerationModalError] = useState(null)

  // Audit History Modal state
  const [auditModalData, setAuditModalData] = useState(null) // { event: ... } or { event: null }
  const [auditEventsHistory, setAuditEventsHistory] = useState([])
  const [isAuditLoading, setIsAuditLoading] = useState(false)

  // Notification state
  const [notification, setNotification] = useState(null)

  // Assign Modal state
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false)
  const [assignStep, setAssignStep] = useState(1) // 1: Lookup email, 2: Group & Role, 3: Confirm
  const [searchEmailInput, setSearchEmailInput] = useState('')
  const [isSearchingEmail, setIsSearchingEmail] = useState(false)
  const [emailLookupError, setEmailLookupError] = useState(null)
  const [foundUser, setFoundUser] = useState(null)
  const [targetGroupId, setTargetGroupId] = useState('')
  const [targetRole, setTargetRole] = useState('lead')
  const [isSubmittingAssignment, setIsSubmittingAssignment] = useState(false)
  const [assignError, setAssignError] = useState(null)

  // Revoke Modal state
  const [revokeModalData, setRevokeModalData] = useState(null)
  const [isSubmittingRevoke, setIsSubmittingRevoke] = useState(false)
  const [revokeError, setRevokeError] = useState(null)

  const organizationId = profile?.organizationId

  // Load college admin panel data and moderation events
  useEffect(() => {
    let isMounted = true

    if (!profile?.isOrgAdmin || !organizationId) {
      return
    }

    // Fetch both panels in parallel
    Promise.all([
      fetchCollegeAdminPanelData(organizationId),
      fetchOrganizationModerationEvents(organizationId),
    ])
      .then(([panelRes, modRes]) => {
        if (!isMounted) return
        if (panelRes.error) {
          setErrorMessage(panelRes.error)
        } else {
          setPanelData(panelRes.data)
        }

        if (!modRes.error && modRes.events) {
          setModerationEvents(modRes.events)
        }
      })
      .catch((err) => {
        if (!isMounted) return
        setErrorMessage(err.message || 'Failed to load administration directory.')
      })
      .finally(() => {
        if (isMounted) {
          setIsLoading(false)
        }
      })

    return () => {
      isMounted = false
    }
  }, [profile?.isOrgAdmin, organizationId, reloadTrigger])

  const hostingGroups = useMemo(() => panelData?.hosting_groups || [], [panelData])

  // Extract unique categories for filtering
  const categories = useMemo(() => {
    const cats = new Set(hostingGroups.map((g) => g.category).filter(Boolean))
    return ['All', ...Array.from(cats).sort()]
  }, [hostingGroups])

  // Filter groups by search query and category
  const q = searchQuery.trim().toLowerCase()
  const filteredGroups = hostingGroups.filter((group) => {
    const matchesCategory =
      selectedCategory === 'All' || group.category === selectedCategory

    if (!matchesCategory) return false
    if (!q) return true

    const matchesName = group.name.toLowerCase().includes(q)
    const matchesDept = (group.department || '').toLowerCase().includes(q)
    const matchesCat = (group.category || '').toLowerCase().includes(q)
    const matchesOrganizer = (group.organizers || []).some(
      (org) =>
        org.email.toLowerCase().includes(q) ||
        org.role.toLowerCase().includes(q)
    )

    return matchesName || matchesDept || matchesCat || matchesOrganizer
  })

  // Aggregate high-level metrics
  const totalGroups = hostingGroups.length
  let totalAssignments = 0
  let unassigned = 0
  let eventsCount = 0

  hostingGroups.forEach((g) => {
    const orgs = g.organizers || []
    totalAssignments += orgs.length
    if (orgs.length === 0) unassigned++
    eventsCount += g.event_counts?.total || 0
  })

  const metrics = {
    totalGroups,
    assignedOrganizers: totalAssignments,
    unassignedGroups: unassigned,
    totalEvents: eventsCount,
    adminCount: panelData?.organization_admins?.length || 1,
  }

  // Format date helper
  const formatDate = (isoString) => {
    if (!isoString) return '—'
    try {
      return new Intl.DateTimeFormat('en-IN', {
        dateStyle: 'medium',
        timeZone: 'Asia/Kolkata',
      }).format(new Date(isoString))
    } catch {
      return isoString
    }
  }

  // Target group object selected in Assign modal
  const selectedGroupObj = useMemo(() => {
    return hostingGroups.find((g) => g.id === targetGroupId) || hostingGroups[0] || null
  }, [hostingGroups, targetGroupId])

  // Check if found user already has assignment in target group (duplicate prevention)
  const isDuplicateAssignment = useMemo(() => {
    if (!foundUser || !selectedGroupObj) return false
    return Boolean(
      (selectedGroupObj.organizers || []).some((org) => org.user_id === foundUser.id)
    )
  }, [foundUser, selectedGroupObj])

  // Existing organizer role for this user in selected group (if duplicate)
  const existingRoleInGroup = useMemo(() => {
    if (!foundUser || !selectedGroupObj) return null
    const existing = (selectedGroupObj.organizers || []).find((org) => org.user_id === foundUser.id)
    if (!existing) return null
    return existing.role === 'lead' ? 'Lead Organizer' : 'Club Coordinator / Co-organizer'
  }, [foundUser, selectedGroupObj])

  // --------------------------------------------------------------------------
  // Assign Modal Handlers
  // --------------------------------------------------------------------------
  const handleOpenAssignModal = (preselectedGroupId = null) => {
    setAssignStep(1)
    setSearchEmailInput('')
    setEmailLookupError(null)
    setFoundUser(null)
    const initialGroupId = preselectedGroupId || hostingGroups[0]?.id || ''
    setTargetGroupId(initialGroupId)
    setTargetRole('lead')
    setAssignError(null)
    setIsAssignModalOpen(true)
  }

  const handleCloseAssignModal = () => {
    if (isSubmittingAssignment) return
    setIsAssignModalOpen(false)
  }

  const handleSearchEmail = async (e) => {
    if (e) e.preventDefault()
    setEmailLookupError(null)
    setFoundUser(null)

    const clean = searchEmailInput.trim().toLowerCase()
    if (!clean) {
      setEmailLookupError('Please enter an email address to look up.')
      return
    }

    setIsSearchingEmail(true)
    const res = await findConfirmedUserByEmail(organizationId, clean)
    setIsSearchingEmail(false)

    if (res.error) {
      setEmailLookupError(res.error)
    } else if (res.user) {
      setFoundUser(res.user)
      setAssignStep(2)
    } else {
      setEmailLookupError(`No confirmed account found with email "${clean}".`)
    }
  }

  const handleConfirmAssignment = async () => {
    if (!foundUser || !targetGroupId || !targetRole) return
    setIsSubmittingAssignment(true)
    setAssignError(null)

    const res = await assignGroupOrganizer({
      organizationId,
      groupId: targetGroupId,
      userId: foundUser.id,
      role: targetRole,
    })

    setIsSubmittingAssignment(false)

    if (res.error) {
      setAssignError(res.error)
    } else {
      const groupName = selectedGroupObj?.name || 'hosting group'
      const roleLabel = targetRole === 'lead' ? 'Lead Organizer' : 'Club Coordinator / Co-organizer'
      setNotification({
        type: 'success',
        message: `Successfully assigned ${foundUser.email} as ${roleLabel} for ${groupName}.`,
      })
      setIsAssignModalOpen(false)
      setReloadTrigger((r) => r + 1)
    }
  }

  // --------------------------------------------------------------------------
  // Revoke Modal Handlers
  // --------------------------------------------------------------------------
  const handleOpenRevokeModal = (org, group) => {
    setRevokeError(null)
    setRevokeModalData({
      assignmentId: org.assignment_id,
      userId: org.user_id,
      email: org.email,
      role: org.role,
      groupName: group.name,
      groupId: group.id,
    })
  }

  const handleCloseRevokeModal = () => {
    if (isSubmittingRevoke) return
    setRevokeModalData(null)
  }

  const handleConfirmRevoke = async () => {
    if (!revokeModalData) return
    setIsSubmittingRevoke(true)
    setRevokeError(null)

    const res = await revokeGroupOrganizer({
      organizationId,
      assignmentId: revokeModalData.assignmentId,
    })

    setIsSubmittingRevoke(false)

    if (res.error) {
      setRevokeError(res.error)
    } else {
      setNotification({
        type: 'success',
        message: `Revoked organizer access for ${revokeModalData.email} from ${revokeModalData.groupName}. Account and events were preserved.`,
      })
      setRevokeModalData(null)
      setReloadTrigger((r) => r + 1)
    }
  }

  // Moderation metrics and filtered list
  const blockedEventsCount = useMemo(() => {
    return moderationEvents.filter((e) => e.is_blocked).length
  }, [moderationEvents])

  const filteredModerationEvents = useMemo(() => {
    const term = moderationSearch.trim().toLowerCase()
    return moderationEvents.filter((ev) => {
      // Block filter
      if (moderationBlockFilter === 'blocked' && !ev.is_blocked) return false
      if (moderationBlockFilter === 'unblocked' && ev.is_blocked) return false

      // Status filter
      if (moderationStatusFilter !== 'all' && ev.status !== moderationStatusFilter) return false

      // Group filter
      if (moderationGroupFilter !== 'all' && ev.hosting_group?.id !== moderationGroupFilter) return false

      // Search term
      if (!term) return true
      const matchesTitle = ev.title.toLowerCase().includes(term)
      const matchesGroup = (ev.hosting_group?.name || '').toLowerCase().includes(term)
      const matchesLocation = (ev.location || '').toLowerCase().includes(term)
      const matchesCategory = (ev.category || '').toLowerCase().includes(term)
      return matchesTitle || matchesGroup || matchesLocation || matchesCategory
    })
  }, [moderationEvents, moderationSearch, moderationBlockFilter, moderationStatusFilter, moderationGroupFilter])

  // --------------------------------------------------------------------------
  // Moderation Modal Handlers (Block & Unblock)
  // --------------------------------------------------------------------------
  const handleOpenModerationModal = (event, action) => {
    setModerationModalError(null)
    setModerationReason('')
    setModerationModalData({ event, action })
  }

  const handleCloseModerationModal = () => {
    if (isSubmittingModeration) return
    setModerationModalData(null)
    setModerationModalError(null)
    setModerationReason('')
  }

  const handleConfirmModeration = async () => {
    if (!moderationModalData || !moderationModalData.event) return
    const { event, action } = moderationModalData
    const cleanReason = moderationReason.trim()

    if (cleanReason.length < 3) {
      setModerationModalError('Please provide a private moderation reason (minimum 3 characters).')
      return
    }

    setIsSubmittingModeration(true)
    setModerationModalError(null)

    let res
    if (action === 'cancel') {
      res = await moderateEventCancellation({
        organizationId,
        eventId: event.id,
        privateReason: cleanReason,
      })
    } else {
      res = await moderateEventBlockStatus({
        organizationId,
        eventId: event.id,
        action,
        reason: cleanReason,
      })
    }

    setIsSubmittingModeration(false)

    if (res.error) {
      setModerationModalError(res.error)
    } else {
      const actionLabel = action === 'cancel' ? 'cancelled' : action === 'block' ? 'blocked' : 'unblocked'
      setNotification({
        type: 'success',
        message: `Successfully ${actionLabel} "${event.title}". Private audit record was saved.`,
      })
      setModerationModalData(null)
      setReloadTrigger((r) => r + 1)
    }
  }

  // --------------------------------------------------------------------------
  // Audit History Modal Handlers
  // --------------------------------------------------------------------------
  const handleOpenAuditHistory = async (event = null) => {
    setAuditModalData({ event })
    setIsAuditLoading(true)
    setAuditEventsHistory([])

    const res = await fetchEventModerationHistory({
      organizationId,
      eventId: event?.id || null,
    })

    setIsAuditLoading(false)
    if (res.error) {
      console.error('[CampusPulse] Error loading audit history:', res.error)
    } else {
      setAuditEventsHistory(res.history || [])
    }
  }

  const handleCloseAuditHistory = () => {
    setAuditModalData(null)
    setAuditEventsHistory([])
  }

  // 1. Guard against non-organization administrators
  if (!profile?.isOrgAdmin) {
    return (
      <div className="mx-auto max-w-2xl py-12 px-4 sm:px-6">
        <div className="rounded-3xl border border-rose-200 bg-white p-8 text-center shadow-lg shadow-rose-100/50">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
            <svg className="h-8 w-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
              />
            </svg>
          </div>
          <h2 className="mt-5 text-xl font-bold tracking-tight text-slate-900">
            Access Denied: College Administrator Privileges Required
          </h2>
          <p className="mt-2 text-xs sm:text-sm text-slate-600 max-w-md mx-auto leading-relaxed">
            The College Administration Directory is strictly restricted to institution-level administrators.
            Club organizers and ordinary student accounts are prohibited by database security policies from viewing organization-wide assignments.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              onClick={onBackToDashboard}
              className="px-4 py-2.5 rounded-xl bg-indigo-600 text-xs font-semibold text-white hover:bg-indigo-700 transition-all cursor-pointer shadow-sm"
            >
              Organizer Dashboard
            </button>
            <button
              onClick={onBackToEvents}
              className="px-4 py-2.5 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-all cursor-pointer"
            >
              Public Events Catalog
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-8 pb-16">
      {/* Top Banner */}
      <div className="rounded-3xl border border-slate-200/90 bg-linear-to-r from-slate-950 via-purple-950 to-slate-900 text-white p-6 sm:p-8 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 rounded-full bg-purple-500/20 border border-purple-400/30 px-3 py-1 text-xs font-semibold text-purple-200">
              <span className="h-2 w-2 rounded-full bg-emerald-400"></span>
              <span>College Administrator Portal — Organizer Access Management</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              {panelData?.organization?.name || 'College Administration Directory'}
            </h1>
            <p className="text-xs sm:text-sm text-slate-300">
              Centralized oversight of student chapters, athletic councils, and assigned club organizers.
            </p>
            <div className="pt-1 flex items-center gap-2 text-xs text-purple-200/80">
              <svg className="h-4 w-4 shrink-0 text-purple-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span>Signed in as <strong className="text-white">{user?.email}</strong> (Organization Admin)</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => handleOpenAssignModal()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-semibold text-white shadow-md shadow-emerald-600/30 hover:bg-emerald-500 active:bg-emerald-700 transition-all cursor-pointer"
            >
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
              </svg>
              <span>Assign Club Organizer</span>
            </button>

            <button
              onClick={onBackToDashboard}
              className="inline-flex items-center gap-1.5 rounded-xl bg-purple-600 px-4 py-2.5 text-xs font-semibold text-white shadow-md shadow-purple-600/30 hover:bg-purple-500 active:bg-purple-700 transition-all cursor-pointer"
            >
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
              </svg>
              <span>Organizer Dashboard</span>
            </button>

            <button
              onClick={() => setReloadTrigger((r) => r + 1)}
              title="Refresh Directory"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800/80 px-3.5 py-2.5 text-xs font-semibold text-slate-200 hover:bg-slate-700 hover:text-white transition-all cursor-pointer"
            >
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              <span>Refresh</span>
            </button>

            <button
              onClick={onSignOut}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800/80 px-3.5 py-2.5 text-xs font-semibold text-slate-200 hover:bg-rose-900/60 hover:text-rose-200 hover:border-rose-800 transition-all cursor-pointer"
            >
              <span>Sign Out</span>
            </button>
          </div>
        </div>

        {/* Security & Scope Notice Bar */}
        <div className="mt-6 rounded-2xl bg-purple-900/40 border border-purple-500/20 px-4 py-3 flex items-center gap-3 text-xs text-purple-200">
          <svg className="h-5 w-5 shrink-0 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
          </svg>
          <div>
            <strong className="text-white">Milestone 4 — Access Management:</strong> Organization administrators can find confirmed accounts by exact email, assign club-organizer roles (Lead Organizer, Club Coordinator / Co-organizer), prevent duplicate assignments, and manage access with immediate effect.
          </div>
        </div>
      </div>

      {/* Notification Toast/Banner */}
      {notification && (
        <div
          className={`rounded-2xl p-4 flex items-center justify-between text-xs font-medium shadow-sm transition-all ${
            notification.type === 'success'
              ? 'bg-emerald-50 border border-emerald-200 text-emerald-800'
              : 'bg-rose-50 border border-rose-200 text-rose-800'
          }`}
        >
          <div className="flex items-center gap-2.5">
            {notification.type === 'success' ? (
              <svg className="h-4 w-4 shrink-0 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
              </svg>
            ) : (
              <svg className="h-4 w-4 shrink-0 text-rose-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            )}
            <span>{notification.message}</span>
          </div>
          <button
            onClick={() => setNotification(null)}
            className="text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
          >
            ✕
          </button>
        </div>
      )}

      {/* Loading Skeleton */}
      {isLoading ? (
        <div className="space-y-6 animate-pulse">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-24 rounded-2xl bg-slate-200"></div>
            ))}
          </div>
          <div className="h-36 rounded-2xl bg-slate-200"></div>
          <div className="h-64 rounded-2xl bg-slate-200"></div>
        </div>
      ) : errorMessage ? (
        /* Error State */
        <div className="rounded-3xl border border-rose-200 bg-white p-8 text-center max-w-xl mx-auto shadow-sm">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-rose-50 text-rose-600 mb-3">
            <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h3 className="text-base font-bold text-slate-900">Failed to Load Administration Directory</h3>
          <p className="mt-1.5 text-xs text-rose-600">{errorMessage}</p>
          <button
            onClick={() => setReloadTrigger((r) => r + 1)}
            className="mt-4 px-4 py-2 rounded-xl bg-purple-600 text-xs font-semibold text-white hover:bg-purple-700 cursor-pointer"
          >
            Retry
          </button>
        </div>
      ) : (
        <>
          {/* Key Metric Overview Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">Hosting Groups</span>
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                  <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                  </svg>
                </span>
              </div>
              <div className="mt-2 text-2xl font-bold text-slate-900">{metrics.totalGroups}</div>
              <p className="mt-1 text-[11px] text-slate-500">Official campus entities</p>
            </div>

            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">Club Organizers</span>
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                  <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                  </svg>
                </span>
              </div>
              <div className="mt-2 text-2xl font-bold text-emerald-600">{metrics.assignedOrganizers}</div>
              <p className="mt-1 text-[11px] text-slate-500">Assigned club leads & co-leads</p>
            </div>

            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">Campus Events</span>
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-purple-50 text-purple-600">
                  <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                </span>
              </div>
              <div className="mt-2 text-2xl font-bold text-purple-600">{moderationEvents.length || metrics.totalEvents}</div>
              <p className="mt-1 text-[11px] text-slate-500">Across all hosting groups</p>
            </div>

            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">Blocked Events</span>
                <span className={`flex h-8 w-8 items-center justify-center rounded-xl ${blockedEventsCount > 0 ? 'bg-rose-100 text-rose-600' : 'bg-slate-100 text-slate-500'}`}>
                  <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
                  </svg>
                </span>
              </div>
              <div className={`mt-2 text-2xl font-bold ${blockedEventsCount > 0 ? 'text-rose-600' : 'text-slate-700'}`}>{blockedEventsCount}</div>
              <p className="mt-1 text-[11px] text-slate-500">Moderation blocks active</p>
            </div>
          </div>

          {/* Navigation Tabs Switcher */}
          <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-3 pt-1">
            <button
              type="button"
              onClick={() => setActiveAdminTab('directory')}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-bold transition-all cursor-pointer ${
                activeAdminTab === 'directory'
                  ? 'bg-purple-600 text-white shadow-md shadow-purple-600/25 ring-2 ring-purple-600/30'
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
              <span>Clubs & Organizer Directory</span>
              <span className={`px-2 py-0.5 rounded-full text-[10px] ${activeAdminTab === 'directory' ? 'bg-purple-800 text-purple-100' : 'bg-slate-100 text-slate-700'}`}>
                {hostingGroups.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveAdminTab('moderation')}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-bold transition-all cursor-pointer ${
                activeAdminTab === 'moderation'
                  ? 'bg-purple-600 text-white shadow-md shadow-purple-600/25 ring-2 ring-purple-600/30'
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
              <span>Event Moderation & Safety</span>
              {blockedEventsCount > 0 ? (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-500 text-white animate-pulse">
                  {blockedEventsCount} Blocked
                </span>
              ) : (
                <span className={`px-2 py-0.5 rounded-full text-[10px] ${activeAdminTab === 'moderation' ? 'bg-purple-800 text-purple-100' : 'bg-slate-100 text-slate-700'}`}>
                  {moderationEvents.length} Events
                </span>
              )}
            </button>
          </div>

          {/* TAB 1: CLUBS & ORGANIZER DIRECTORY */}
          {activeAdminTab === 'directory' && (
            <>
              {/* Organization Administrators Section */}
              <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <div>
                <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <span>College-Level Administrators</span>
                  <span className="rounded-full bg-purple-100 text-purple-800 text-[10px] font-bold px-2 py-0.5">
                    {panelData?.organization_admins?.length || 0}
                  </span>
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Users with permanent campus-wide oversight across all hosting groups and events
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {(panelData?.organization_admins || []).map((admin) => (
                <div
                  key={admin.id}
                  className="rounded-2xl border border-purple-100 bg-purple-50/40 p-4 flex items-center justify-between"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-600 text-white font-bold text-xs shadow-xs">
                      {admin.email.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <div className="text-xs font-semibold text-slate-900">{admin.email}</div>
                      <div className="text-[11px] text-slate-500">
                        Assigned on {formatDate(admin.created_at)}
                      </div>
                    </div>
                  </div>
                  <span className="inline-flex items-center rounded-full bg-purple-100 px-2.5 py-1 text-[11px] font-semibold text-purple-800 capitalize">
                    {admin.role}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Hosting Groups & Organizer Assignments Directory */}
          <div className="space-y-4">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Hosting Groups & Organizer Assignments
                </h2>
                <p className="text-xs text-slate-500">
                  Showing {filteredGroups.length} of {panelData?.hosting_groups?.length || 0} entities
                </p>
              </div>

              {/* Search input */}
              <div className="relative min-w-[260px] max-w-md w-full">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Filter by group, dept, or organizer email..."
                  className="w-full rounded-xl border border-slate-300 bg-white pl-9 pr-4 py-2 text-xs text-slate-900 placeholder-slate-400 focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/20 transition-all"
                />
                <svg
                  className="absolute left-3 top-2.5 h-4 w-4 text-slate-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
            </div>

            {/* Category Filter Pills */}
            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                    selectedCategory === cat
                      ? 'bg-purple-600 text-white shadow-xs'
                      : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Group Cards Grid */}
            <div className="space-y-4 pt-2">
              {filteredGroups.length === 0 ? (
                <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-12 text-center">
                  <p className="text-xs text-slate-500 font-medium">No hosting groups match your search filter.</p>
                </div>
              ) : (
                filteredGroups.map((group) => {
                  const organizers = group.organizers || []
                  const eventCounts = group.event_counts || { total: 0, published: 0, draft: 0, blocked: 0 }

                  return (
                    <div
                      key={group.id}
                      className="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-xs hover:border-slate-300 transition-all"
                    >
                      {/* Group Header Info */}
                      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 pb-4 border-b border-slate-100">
                        <div className="space-y-1.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="text-base font-bold text-slate-900">{group.name}</h3>
                            <span className="inline-flex items-center rounded-full bg-slate-100 border border-slate-200 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700">
                              {group.category}
                            </span>
                          </div>
                          {group.department && (
                            <p className="text-xs text-indigo-600 font-medium">
                              {group.department}
                            </p>
                          )}
                          {group.description && (
                            <p className="text-xs text-slate-600 max-w-3xl leading-relaxed pt-0.5">
                              {group.description}
                            </p>
                          )}
                        </div>

                        {/* Event Count Badges & Assign Button */}
                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-50 border border-slate-200 px-2.5 py-1 text-[11px] font-medium text-slate-600" title="Total Events">
                            <span>Events:</span>
                            <strong className="text-slate-900">{eventCounts.total}</strong>
                          </span>
                          {eventCounts.published > 0 && (
                            <span className="inline-flex items-center rounded-lg bg-emerald-50 border border-emerald-200 px-2.5 py-1 text-[11px] font-semibold text-emerald-700">
                              {eventCounts.published} Published
                            </span>
                          )}
                          {eventCounts.draft > 0 && (
                            <span className="inline-flex items-center rounded-lg bg-amber-50 border border-amber-200 px-2.5 py-1 text-[11px] font-semibold text-amber-700">
                              {eventCounts.draft} Drafts
                            </span>
                          )}
                          {eventCounts.blocked > 0 && (
                            <span className="inline-flex items-center rounded-lg bg-rose-50 border border-rose-200 px-2.5 py-1 text-[11px] font-semibold text-rose-700">
                              {eventCounts.blocked} Blocked
                            </span>
                          )}

                          <button
                            onClick={() => handleOpenAssignModal(group.id)}
                            className="inline-flex items-center gap-1 rounded-xl bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 active:bg-slate-950 transition-all cursor-pointer shadow-xs ml-1"
                          >
                            <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                            </svg>
                            <span>Assign Organizer</span>
                          </button>
                        </div>
                      </div>

                      {/* Organizer Assignments Subsection */}
                      <div className="mt-4 pt-1">
                        <div className="flex items-center justify-between mb-3">
                          <div className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-2">
                            <span>Assigned Club Organizers</span>
                            <span className="rounded-full bg-slate-100 text-slate-700 text-[10px] font-bold px-2 py-0.5">
                              {organizers.length}
                            </span>
                          </div>

                          <span className="text-[11px] text-slate-400 italic">
                            Supports multiple co-organizers per group
                          </span>
                        </div>

                        {organizers.length === 0 ? (
                          <div className="rounded-2xl border border-amber-200/80 bg-amber-50/50 p-4 flex items-center justify-between gap-3">
                            <div className="flex items-center gap-3">
                              <svg className="h-5 w-5 shrink-0 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                              </svg>
                              <div className="text-xs text-amber-900">
                                <span className="font-semibold">Unassigned:</span> No club organizers are currently assigned to {group.name}. Organization administrators retain direct draft and publication privileges for this group.
                              </div>
                            </div>
                            <button
                              onClick={() => handleOpenAssignModal(group.id)}
                              className="shrink-0 text-xs font-semibold text-amber-900 bg-amber-200/60 hover:bg-amber-200 px-3 py-1.5 rounded-xl transition-all cursor-pointer"
                            >
                              + Assign Now
                            </button>
                          </div>
                        ) : (
                          <div className="overflow-x-auto rounded-2xl border border-slate-200">
                            <table className="w-full text-left text-xs">
                              <thead className="bg-slate-50 text-[11px] uppercase tracking-wider text-slate-500 border-b border-slate-200 font-semibold">
                                <tr>
                                  <th className="py-2.5 px-4">Organizer</th>
                                  <th className="py-2.5 px-4">Role</th>
                                  <th className="py-2.5 px-4">Assigned On</th>
                                  <th className="py-2.5 px-4">User Identifier</th>
                                  <th className="py-2.5 px-4 text-right">Actions</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-slate-100 bg-white">
                                {organizers.map((org) => (
                                  <tr key={org.assignment_id} className="hover:bg-slate-50/60 transition-colors">
                                    <td className="py-3 px-4 font-semibold text-slate-900 flex items-center gap-2.5">
                                      <div className="h-7 w-7 rounded-lg bg-indigo-50 border border-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-[10px]">
                                        {org.email.charAt(0).toUpperCase()}
                                      </div>
                                      <span>{org.email}</span>
                                    </td>
                                    <td className="py-3 px-4">
                                      <span
                                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                                          org.role === 'lead'
                                            ? 'bg-indigo-100 text-indigo-800 border border-indigo-200'
                                            : 'bg-teal-100 text-teal-800 border border-teal-200'
                                        }`}
                                      >
                                        {org.role === 'lead' ? 'Lead Organizer' : 'Club Coordinator / Co-organizer'}
                                      </span>
                                    </td>
                                    <td className="py-3 px-4 text-slate-600">
                                      {formatDate(org.created_at)}
                                    </td>
                                    <td className="py-3 px-4 text-slate-400 font-mono text-[10px]">
                                      {org.user_id.slice(0, 8)}...{org.user_id.slice(-4)}
                                    </td>
                                    <td className="py-3 px-4 text-right">
                                      <button
                                        onClick={() => handleOpenRevokeModal(org, group)}
                                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-rose-600 hover:text-rose-800 hover:bg-rose-50 px-2.5 py-1 rounded-lg transition-all cursor-pointer border border-transparent hover:border-rose-200"
                                      >
                                        <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                        </svg>
                                        <span>Revoke</span>
                                      </button>
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        )}
                      </div>
                    </div>
                  )
                })
              )}
            </div>
          </div>
        </>
      )}

      {/* TAB 2: EVENT MODERATION & SAFETY */}
      {activeAdminTab === 'moderation' && (
        <div className="space-y-6">
          {/* Moderation Controls Header */}
          <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs space-y-4">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                  <span>Campus Event Moderation & Administrative Oversight</span>
                  {blockedEventsCount > 0 && (
                    <span className="rounded-full bg-rose-100 text-rose-800 text-[11px] font-bold px-2.5 py-0.5 border border-rose-200">
                      {blockedEventsCount} Blocked
                    </span>
                  )}
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Institutional controls to block and unblock campus events. Every moderation decision requires a private reason and is recorded in the permanent audit trail.
                </p>
              </div>

              <button
                type="button"
                onClick={() => handleOpenAuditHistory(null)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-purple-200 bg-purple-50/70 text-purple-900 hover:bg-purple-100 text-xs font-semibold transition-all cursor-pointer shadow-xs shrink-0"
              >
                <svg className="h-4 w-4 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span>View Full Moderation Audit Trail</span>
              </button>
            </div>

            {/* Filter and Search Bar */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2 border-t border-slate-100">
              {/* Search Input */}
              <div className="relative">
                <input
                  type="text"
                  value={moderationSearch}
                  onChange={(e) => setModerationSearch(e.target.value)}
                  placeholder="Search title, venue, group..."
                  className="w-full rounded-xl border border-slate-300 bg-white pl-9 pr-3 py-2 text-xs text-slate-900 placeholder-slate-400 focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/20"
                />
                <svg
                  className="absolute left-3 top-2.5 h-4 w-4 text-slate-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>

              {/* Block State Filter */}
              <div>
                <select
                  value={moderationBlockFilter}
                  onChange={(e) => setModerationBlockFilter(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/20"
                >
                  <option value="all">All Moderation States ({moderationEvents.length})</option>
                  <option value="blocked">Blocked Only ({blockedEventsCount})</option>
                  <option value="unblocked">Active / Unblocked ({moderationEvents.length - blockedEventsCount})</option>
                </select>
              </div>

              {/* Lifecycle Status Filter */}
              <div>
                <select
                  value={moderationStatusFilter}
                  onChange={(e) => setModerationStatusFilter(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/20"
                >
                  <option value="all">All Lifecycle Statuses</option>
                  <option value="published">Published</option>
                  <option value="draft">Draft</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>

              {/* Hosting Group Filter */}
              <div>
                <select
                  value={moderationGroupFilter}
                  onChange={(e) => setModerationGroupFilter(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/20"
                >
                  <option value="all">All Hosting Groups ({hostingGroups.length})</option>
                  {hostingGroups.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Moderation Events Grid/List */}
          <div className="space-y-3">
            {filteredModerationEvents.length === 0 ? (
              <div className="rounded-3xl border border-slate-200 bg-white p-12 text-center shadow-xs">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400 mb-3">
                  <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
                <h3 className="text-sm font-bold text-slate-900">No Events Found</h3>
                <p className="mt-1 text-xs text-slate-500">
                  No campus events match the selected search or moderation filter criteria.
                </p>
              </div>
            ) : (
              filteredModerationEvents.map((ev) => (
                <div
                  key={ev.id}
                  className={`rounded-3xl border bg-white p-5 sm:p-6 shadow-xs transition-all ${
                    ev.is_blocked
                      ? 'border-rose-300 bg-rose-50/25 ring-1 ring-rose-200/50'
                      : 'border-slate-200/90 hover:border-slate-300'
                  }`}
                >
                  <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
                    {/* Event Info */}
                    <div className="space-y-2 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-slate-100 text-slate-800 text-[10px] font-bold px-2.5 py-0.5">
                          {ev.category}
                        </span>
                        <span className="text-xs font-semibold text-purple-700 bg-purple-50 px-2 py-0.5 rounded-md border border-purple-100">
                          {ev.hosting_group?.name || 'Club'}
                        </span>

                        {/* Lifecycle Badge */}
                        {ev.status === 'published' ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 border border-emerald-200">
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-600"></span>
                            Published
                          </span>
                        ) : ev.status === 'draft' ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 text-amber-800 text-[10px] font-bold px-2 py-0.5 border border-amber-200">
                            <span className="h-1.5 w-1.5 rounded-full bg-amber-600"></span>
                            Draft
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 text-slate-700 text-[10px] font-bold px-2 py-0.5 border border-slate-300">
                            Cancelled
                          </span>
                        )}

                        {/* Moderation State Badge */}
                        {ev.is_blocked ? (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-100 text-rose-800 text-[10px] font-extrabold px-3 py-0.5 border border-rose-300">
                            <span className="h-2 w-2 rounded-full bg-rose-600 animate-pulse"></span>
                            Blocked by Administration
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-semibold px-2 py-0.5 border border-emerald-200">
                            Active / Unblocked
                          </span>
                        )}
                      </div>

                      <h3 className="text-base font-bold text-slate-900">
                        {ev.title}
                      </h3>

                      <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                        {ev.short_description}
                      </p>

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 pt-1">
                        <div className="flex items-center gap-1">
                          <svg className="h-3.5 w-3.5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                          </svg>
                          <span>{formatDate(ev.starts_at)}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <svg className="h-3.5 w-3.5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                          </svg>
                          <span>{ev.location}</span>
                        </div>
                      </div>

                      {/* Latest Moderation Note preview if blocked */}
                      {ev.is_blocked && ev.latest_moderation && (
                        <div className="rounded-2xl border border-rose-200 bg-rose-50/80 p-3 text-xs text-rose-900 space-y-1 mt-2">
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-[11px] text-rose-800 uppercase tracking-wider flex items-center gap-1">
                              <svg className="h-3.5 w-3.5 text-rose-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                              </svg>
                              Private Reason for Block:
                            </span>
                            <span className="text-[10px] text-rose-600">
                              {formatDate(ev.latest_moderation.created_at)}
                            </span>
                          </div>
                          <p className="italic text-rose-950 font-medium">"{ev.latest_moderation.reason}"</p>
                          {ev.latest_moderation.moderator_email && (
                            <p className="text-[10px] text-rose-700">
                              Recorded by: {ev.latest_moderation.moderator_email}
                            </p>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Action Buttons */}
                    <div className="flex flex-row lg:flex-col items-center lg:items-end gap-2 shrink-0 pt-2 lg:pt-0 border-t lg:border-t-0 border-slate-100">
                      {ev.is_blocked ? (
                        <button
                          type="button"
                          onClick={() => handleOpenModerationModal(ev, 'unblock')}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 active:bg-emerald-700 text-white font-bold text-xs shadow-md shadow-emerald-600/20 transition-all cursor-pointer"
                        >
                          <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                          <span>Unblock Event</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleOpenModerationModal(ev, 'block')}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 active:bg-rose-700 text-white font-bold text-xs shadow-md shadow-rose-600/20 transition-all cursor-pointer"
                        >
                          <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
                          </svg>
                          <span>Block Event</span>
                        </button>
                      )}

                      {/* Cancel Event Button */}
                      {ev.status !== 'cancelled' ? (
                        <button
                          type="button"
                          onClick={() => handleOpenModerationModal(ev, 'cancel')}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-amber-300 bg-amber-50 hover:bg-amber-100 active:bg-amber-200 text-amber-900 font-bold text-xs shadow-xs transition-all cursor-pointer"
                        >
                          <svg className="h-3.5 w-3.5 text-amber-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                          </svg>
                          <span>Cancel Event</span>
                        </button>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-400 py-1">
                          ✓ Cancelled
                        </span>
                      )}

                      <button
                        type="button"
                        onClick={() => handleOpenAuditHistory(ev)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 font-semibold text-[11px] transition-all cursor-pointer"
                      >
                        <svg className="h-3.5 w-3.5 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <span>Audit History ({ev.moderation_count || 0})</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </>
  )}

      {/* ==================================================================== */}
      {/* ASSIGN CLUB ORGANIZER MODAL (Multi-step with explicit confirmation)   */}
      {/* ==================================================================== */}
      {isAssignModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-3xl bg-white border border-slate-200 shadow-2xl p-6 sm:p-7 space-y-5 animate-in fade-in zoom-in-95 duration-150">
            {/* Modal Header */}
            <div className="flex items-start justify-between pb-3 border-b border-slate-100">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-lg font-bold text-slate-900">Assign Club Organizer</h3>
                  <span className="rounded-full bg-purple-100 text-purple-800 text-[10px] font-bold px-2 py-0.5">
                    Step {assignStep} of 3
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-0.5">
                  Grant event management permissions for an existing confirmed student account.
                </p>
              </div>
              <button
                onClick={handleCloseAssignModal}
                disabled={isSubmittingAssignment}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Error in modal */}
            {assignError && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700 flex items-start gap-2">
                <svg className="h-4 w-4 shrink-0 mt-0.5 text-rose-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span>{assignError}</span>
              </div>
            )}

            {/* STEP 1: Find Account by Exact Email */}
            {assignStep === 1 && (
              <form onSubmit={handleSearchEmail} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                    Account Email Address
                  </label>
                  <p className="text-[11px] text-slate-500">
                    Enter the exact email address. For security and privacy, full user directories are not browsable.
                  </p>
                  <div className="flex gap-2 pt-1">
                    <input
                      type="email"
                      required
                      value={searchEmailInput}
                      onChange={(e) => setSearchEmailInput(e.target.value)}
                      placeholder="e.g. m3.test.admin.b@campus.edu"
                      className="flex-1 rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-xs text-slate-900 placeholder-slate-400 focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/20"
                    />
                    <button
                      type="submit"
                      disabled={isSearchingEmail}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-purple-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-purple-500 active:bg-purple-700 disabled:opacity-50 transition-all cursor-pointer shrink-0"
                    >
                      {isSearchingEmail ? (
                        <>
                          <div className="h-3 w-3 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
                          <span>Searching...</span>
                        </>
                      ) : (
                        <>
                          <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                          </svg>
                          <span>Find Account</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* Lookup error message */}
                {emailLookupError && (
                  <div className="rounded-xl border border-rose-200 bg-rose-50/80 p-3 text-xs text-rose-700 flex items-start gap-2">
                    <svg className="h-4 w-4 shrink-0 text-rose-500 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                    </svg>
                    <div>
                      <div className="font-semibold">{emailLookupError}</div>
                      <div className="mt-0.5 text-[11px] text-rose-600">
                        The account must be previously registered and confirmed in Supabase Auth.
                      </div>
                    </div>
                  </div>
                )}

                <div className="flex justify-end pt-2">
                  <button
                    type="button"
                    onClick={handleCloseAssignModal}
                    className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}

            {/* STEP 2: Select Hosting Group & Role */}
            {assignStep === 2 && foundUser && (
              <div className="space-y-4">
                {/* Found user preview badge */}
                <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-3.5 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600 text-white font-bold text-xs">
                      ✓
                    </div>
                    <div>
                      <div className="text-xs font-bold text-emerald-950 flex items-center gap-1.5">
                        <span>{foundUser.email}</span>
                        <span className="rounded-full bg-emerald-200 text-emerald-900 text-[10px] font-semibold px-2 py-0.2">
                          Confirmed Account
                        </span>
                      </div>
                      <div className="text-[11px] text-emerald-800">
                        User ID: <span className="font-mono">{foundUser.id.slice(0, 12)}...</span> · Joined {formatDate(foundUser.created_at)}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setAssignStep(1)}
                    className="text-[11px] font-semibold text-emerald-700 hover:text-emerald-900 underline cursor-pointer"
                  >
                    Change
                  </button>
                </div>

                {/* Hosting Group Dropdown */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                    Target Hosting Group
                  </label>
                  <select
                    value={targetGroupId}
                    onChange={(e) => setTargetGroupId(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/20"
                  >
                    {hostingGroups.map((g) => (
                      <option key={g.id} value={g.id}>
                        {g.name} ({g.category})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Role Selector */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                    Organizer Role
                  </label>

                  <div className="grid grid-cols-2 gap-2 pt-0.5">
                    <button
                      type="button"
                      onClick={() => setTargetRole('lead')}
                      className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                        targetRole === 'lead'
                          ? 'border-indigo-600 bg-indigo-50/70 text-indigo-950 ring-2 ring-indigo-600/20 shadow-xs'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <div className="text-xs font-bold text-slate-900">
                        Lead Organizer
                      </div>
                      <p className="mt-1 text-[11px] text-slate-500 leading-tight">
                        Primary club lead with full event drafting, editing, and publishing authority.
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() => setTargetRole('coordinator')}
                      className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                        targetRole === 'coordinator'
                          ? 'border-teal-600 bg-teal-50/70 text-teal-950 ring-2 ring-teal-600/20 shadow-xs'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <div className="text-xs font-bold text-slate-900">
                        Club Coordinator / Co-organizer
                      </div>
                      <p className="mt-1 text-[11px] text-slate-500 leading-tight">
                        Student or staff co-organizer assisting with event planning, drafting, and coordination.
                      </p>
                    </button>
                  </div>
                </div>

                {/* Duplicate Assignment Warning */}
                {isDuplicateAssignment && (
                  <div className="rounded-2xl border border-amber-300 bg-amber-50 p-3.5 flex items-start gap-2.5 text-xs text-amber-900">
                    <svg className="h-5 w-5 shrink-0 text-amber-600 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                    </svg>
                    <div>
                      <div className="font-bold">Duplicate Assignment Prevented</div>
                      <p className="mt-0.5 text-[11px] text-amber-800">
                        <strong>{foundUser.email}</strong> is already assigned to <strong>{selectedGroupObj?.name}</strong> as <em>{existingRoleInGroup}</em>. Each account may only have one role assignment per hosting group.
                      </p>
                    </div>
                  </div>
                )}

                <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setAssignStep(1)}
                    className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    ← Back to Lookup
                  </button>
                  <button
                    type="button"
                    disabled={isDuplicateAssignment}
                    onClick={() => setAssignStep(3)}
                    className="px-4 py-2 rounded-xl bg-purple-600 text-xs font-semibold text-white hover:bg-purple-500 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer shadow-xs"
                  >
                    Next: Review & Confirm →
                  </button>
                </div>
              </div>
            )}

            {/* STEP 3: Explicit Confirmation Preview (Requirement: 'Show the selected email, group and role before I confirm an assignment.') */}
            {assignStep === 3 && foundUser && selectedGroupObj && (
              <div className="space-y-4">
                <div className="rounded-2xl bg-purple-50/80 border border-purple-200/80 p-4 space-y-3">
                  <div className="text-xs font-bold uppercase tracking-wider text-purple-900">
                    Review Assignment Details Before Confirmation
                  </div>

                  <dl className="grid grid-cols-1 gap-2.5 text-xs">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between py-1.5 border-b border-purple-200/50">
                      <dt className="text-slate-500 font-medium">Selected Account Email:</dt>
                      <dd className="font-bold text-slate-900">{foundUser.email}</dd>
                    </div>

                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between py-1.5 border-b border-purple-200/50">
                      <dt className="text-slate-500 font-medium">Hosting Group:</dt>
                      <dd className="font-bold text-slate-900">{selectedGroupObj.name}</dd>
                    </div>

                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between py-1.5 border-b border-purple-200/50">
                      <dt className="text-slate-500 font-medium">Assigned Role:</dt>
                      <dd className="font-bold text-slate-900">
                        {targetRole === 'lead' ? 'Lead Organizer' : 'Club Coordinator / Co-organizer'}
                      </dd>
                    </div>

                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between py-1.5">
                      <dt className="text-slate-500 font-medium">Parent Organization:</dt>
                      <dd className="font-semibold text-slate-700">{panelData?.organization?.name}</dd>
                    </div>
                  </dl>
                </div>

                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-[11px] text-slate-600 space-y-1">
                  <div className="font-semibold text-slate-900">Permissions Granted:</div>
                  <ul className="list-disc pl-4 space-y-0.5">
                    <li>Allows this member to create, draft, publish, and manage events for <strong>{selectedGroupObj.name}</strong>.</li>
                    <li>Permissions take effect immediately upon confirmation.</li>
                    <li>Multiple organizers can co-manage this group.</li>
                  </ul>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    disabled={isSubmittingAssignment}
                    onClick={() => setAssignStep(2)}
                    className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50 cursor-pointer"
                  >
                    ← Edit Selection
                  </button>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={isSubmittingAssignment}
                      onClick={handleCloseAssignModal}
                      className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50 cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      disabled={isSubmittingAssignment}
                      onClick={handleConfirmAssignment}
                      className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-emerald-600 text-xs font-bold text-white hover:bg-emerald-500 active:bg-emerald-700 disabled:opacity-50 cursor-pointer shadow-md shadow-emerald-600/20"
                    >
                      {isSubmittingAssignment ? (
                        <>
                          <div className="h-3 w-3 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
                          <span>Granting Access...</span>
                        </>
                      ) : (
                        <span>Confirm & Assign Access</span>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* REVOKE CLUB ORGANIZER MODAL (Explicit clear removal confirmation)     */}
      {/* ==================================================================== */}
      {revokeModalData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-3xl bg-white border border-rose-200 shadow-2xl p-6 space-y-4 animate-in fade-in zoom-in-95 duration-150">
            {/* Header */}
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
                <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">Revoke Club Organizer Access</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Confirm the removal of organizer permissions for this group.
                </p>
              </div>
            </div>

            {/* Error in revoke modal */}
            {revokeError && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">
                {revokeError}
              </div>
            )}

            {/* Confirmation details */}
            <div className="rounded-2xl bg-slate-50 border border-slate-200/80 p-4 space-y-2.5 text-xs text-slate-700">
              <p>
                Are you sure you want to revoke organizer access for:
              </p>
              <div className="rounded-xl bg-white border border-slate-200 p-3 space-y-1">
                <div className="font-bold text-slate-900 text-sm">{revokeModalData.email}</div>
                <div className="text-slate-500 text-xs">
                  Group: <strong className="text-slate-800">{revokeModalData.groupName}</strong>
                </div>
                <div className="text-slate-500 text-xs">
                  Role: <strong className="text-slate-800">{revokeModalData.role === 'lead' ? 'Lead Organizer' : 'Club Coordinator / Co-organizer'}</strong>
                </div>
              </div>
            </div>

            {/* Scope of removal */}
            <div className="rounded-xl bg-emerald-50/70 border border-emerald-200/80 p-3.5 text-[11px] text-emerald-950 space-y-1.5">
              <div className="font-bold text-emerald-900">
                Scope of Removal:
              </div>
              <ul className="space-y-1 pl-1">
                <li className="flex items-start gap-1.5">
                  <span className="text-emerald-700 font-bold">✓</span>
                  <span><strong>Only this club assignment</strong> will be removed.</span>
                </li>
                <li className="flex items-start gap-1.5">
                  <span className="text-emerald-700 font-bold">✓</span>
                  <span>The user account (<strong>{revokeModalData.email}</strong>) and login credentials remain fully active.</span>
                </li>
                <li className="flex items-start gap-1.5">
                  <span className="text-emerald-700 font-bold">✓</span>
                  <span>Any memberships in other groups and all published/draft events are preserved.</span>
                </li>
                <li className="flex items-start gap-1.5">
                  <span className="text-rose-600 font-bold">⚠️</span>
                  <span><strong>Immediate update:</strong> They will immediately lose permission to create, edit, or publish events for this group, even if their session remains open.</span>
                </li>
              </ul>
            </div>

            {/* Actions */}
            <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-100">
              <button
                type="button"
                disabled={isSubmittingRevoke}
                onClick={handleCloseRevokeModal}
                className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50 cursor-pointer"
              >
                Cancel / Keep Access
              </button>
              <button
                type="button"
                disabled={isSubmittingRevoke}
                onClick={handleConfirmRevoke}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-600 text-xs font-bold text-white hover:bg-rose-700 active:bg-rose-800 disabled:opacity-50 cursor-pointer shadow-md shadow-rose-600/20"
              >
                {isSubmittingRevoke ? (
                  <>
                    <div className="h-3 w-3 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
                    <span>Revoking Access...</span>
                  </>
                ) : (
                  <span>Confirm Revocation</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* EVENT MODERATION MODAL (Block, Unblock & Cancel with Private Reason)  */}
      {/* ==================================================================== */}
      {moderationModalData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-3xl bg-white border border-slate-200 shadow-2xl p-6 sm:p-7 space-y-4 animate-in fade-in zoom-in-95 duration-150">
            {/* Header */}
            <div className="flex items-start gap-3">
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl ${
                  moderationModalData.action === 'block'
                    ? 'bg-rose-50 text-rose-600'
                    : moderationModalData.action === 'cancel'
                    ? 'bg-amber-50 text-amber-600'
                    : 'bg-emerald-50 text-emerald-600'
                }`}
              >
                {moderationModalData.action === 'block' ? (
                  <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
                  </svg>
                ) : moderationModalData.action === 'cancel' ? (
                  <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                ) : (
                  <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                )}
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  {moderationModalData.action === 'block'
                    ? 'Block Campus Event'
                    : moderationModalData.action === 'cancel'
                    ? 'Cancel Campus Event'
                    : 'Unblock Campus Event'}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  {moderationModalData.action === 'block'
                    ? 'Institutional Moderation Enforcement'
                    : moderationModalData.action === 'cancel'
                    ? 'Institutional Cancellation & Audit Logging'
                    : 'Restore Event Access & Visibility'}
                </p>
              </div>
            </div>

            {/* Error in modal */}
            {moderationModalError && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">
                {moderationModalError}
              </div>
            )}

            {/* Event Details Card */}
            <div className="rounded-2xl bg-slate-50 border border-slate-200/80 p-4 space-y-2 text-xs text-slate-700">
              <div className="font-bold text-slate-900 text-sm">
                {moderationModalData.event.title}
              </div>
              <div className="text-slate-600 flex items-center justify-between">
                <span>Hosting Group: <strong>{moderationModalData.event.hosting_group?.name || 'Club'}</strong></span>
                <span className="capitalize px-2 py-0.5 rounded-full bg-slate-200 text-slate-800 text-[10px] font-bold">
                  Status: {moderationModalData.event.status}
                </span>
              </div>
            </div>

            {/* Scope and Consequence Explanation */}
            <div
              className={`rounded-xl border p-3.5 text-[11px] space-y-1.5 ${
                moderationModalData.action === 'block'
                  ? 'bg-rose-50/70 border-rose-200 text-rose-950'
                  : moderationModalData.action === 'cancel'
                  ? 'bg-amber-50/70 border-amber-200 text-amber-950'
                  : 'bg-emerald-50/70 border-emerald-200 text-emerald-950'
              }`}
            >
              <div className="font-bold">
                {moderationModalData.action === 'block'
                  ? 'Effect of Moderation Block:'
                  : moderationModalData.action === 'cancel'
                  ? 'Effect of Administrative Cancellation:'
                  : 'Effect of Lifting Block:'}
              </div>
              <ul className="space-y-1 pl-1">
                {moderationModalData.action === 'block' ? (
                  <>
                    <li className="flex items-start gap-1.5">
                      <span className="text-rose-600 font-bold">⚠️</span>
                      <span><strong>Hides immediately:</strong> Disappears from public event listings and direct public retrieval.</span>
                    </li>
                    <li className="flex items-start gap-1.5">
                      <span className="text-rose-600 font-bold">⚠️</span>
                      <span><strong>Club organizers:</strong> Can see its blocked status but are strictly prohibited by database rules from editing or unblocking it.</span>
                    </li>
                    <li className="flex items-start gap-1.5">
                      <span className="text-slate-600 font-bold">✓</span>
                      <span><strong>Status preserved:</strong> The original lifecycle state (<strong>{moderationModalData.event.status}</strong>) remains unchanged in the database.</span>
                    </li>
                  </>
                ) : moderationModalData.action === 'cancel' ? (
                  <>
                    <li className="flex items-start gap-1.5">
                      <span className="text-amber-600 font-bold">⚠️</span>
                      <span><strong>Sets status to Cancelled:</strong> Event status becomes <strong>Cancelled</strong>. Event content, schedule, and hosting group details are preserved intact.</span>
                    </li>
                    <li className="flex items-start gap-1.5">
                      <span className="text-amber-600 font-bold">⚠️</span>
                      <span>
                        <strong>Public visibility:</strong> {moderationModalData.event.is_blocked ? (
                          <>Because this event is currently blocked, it remains hidden from public visitors. If unblocked in the future, it will display as cancelled with registration actions disabled.</>
                        ) : (
                          <>Remains publicly readable with a prominent cancellation banner. Public registration actions are disabled.</>
                        )}
                      </span>
                    </li>
                    <li className="flex items-start gap-1.5">
                      <span className="text-slate-600 font-bold">✓</span>
                      <span><strong>Block state preserved:</strong> Current moderation block status (<strong>{moderationModalData.event.is_blocked ? 'Blocked' : 'Unblocked'}</strong>) remains unchanged.</span>
                    </li>
                    <li className="flex items-start gap-1.5">
                      <span className="text-rose-600 font-bold">🔒</span>
                      <span><strong>Club organizers:</strong> Strictly prohibited by database triggers from reversing this cancellation through edit, publish, or unpublish requests.</span>
                    </li>
                  </>
                ) : (
                  <>
                    <li className="flex items-start gap-1.5">
                      <span className="text-emerald-700 font-bold">✓</span>
                      <span>
                        {moderationModalData.event.status === 'draft' ? (
                          <><strong>Draft preserved:</strong> This event is a Draft. Unblocking will <em>not</em> publish it. It stays private to its assigned club organizers.</>
                        ) : moderationModalData.event.status === 'cancelled' ? (
                          <><strong>Cancelled state preserved:</strong> This event is Cancelled. Unblocking restores public visibility as a cancelled event with disabled registrations.</>
                        ) : (
                          <><strong>Public visibility:</strong> Restores public visibility under existing public-read rules (<strong>{moderationModalData.event.status}</strong>).</>
                        )}
                      </span>
                    </li>
                    <li className="flex items-start gap-1.5">
                      <span className="text-emerald-700 font-bold">✓</span>
                      <span><strong>Edit permissions:</strong> Club organizers regain permission to manage the event.</span>
                    </li>
                  </>
                )}
              </ul>
            </div>

            {/* Private Reason Textarea */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                Private Reason <span className="text-rose-600">*</span>
              </label>
              <p className="text-[11px] text-slate-500">
                Required for administrative audit log. Visible only to college administrators, never to students or public visitors.
              </p>
              <textarea
                rows={3}
                value={moderationReason}
                onChange={(e) => setModerationReason(e.target.value)}
                placeholder={
                  moderationModalData.action === 'block'
                    ? 'Specify the policy violation, safety concern, or administrative review finding (minimum 3 characters)...'
                    : moderationModalData.action === 'cancel'
                    ? 'Specify the administrative rationale for cancelling this event (minimum 3 characters)...'
                    : 'Detail the resolution or verification that allows lifting the block (minimum 3 characters)...'
                }
                className="w-full rounded-xl border border-slate-300 p-3 text-xs text-slate-900 placeholder-slate-400 focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/20"
              />
              <div className="text-[10px] text-slate-400 text-right">
                Recorded under administrator: {user?.email}
              </div>
            </div>

            {/* Modal Actions */}
            <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-100">
              <button
                type="button"
                disabled={isSubmittingModeration}
                onClick={handleCloseModerationModal}
                className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isSubmittingModeration || moderationReason.trim().length < 3}
                onClick={handleConfirmModeration}
                className={`inline-flex items-center gap-1.5 px-5 py-2 rounded-xl text-xs font-bold text-white disabled:opacity-50 cursor-pointer shadow-md ${
                  moderationModalData.action === 'block'
                    ? 'bg-rose-600 hover:bg-rose-700 active:bg-rose-800 shadow-rose-600/20'
                    : moderationModalData.action === 'cancel'
                    ? 'bg-amber-600 hover:bg-amber-700 active:bg-amber-800 shadow-amber-600/20'
                    : 'bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 shadow-emerald-600/20'
                }`}
              >
                {isSubmittingModeration ? (
                  <>
                    <div className="h-3 w-3 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
                    <span>Recording Decision...</span>
                  </>
                ) : (
                  <span>
                    {moderationModalData.action === 'block'
                      ? 'Confirm & Block Event'
                      : moderationModalData.action === 'cancel'
                      ? 'Confirm & Cancel Event'
                      : 'Confirm & Unblock Event'}
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* MODERATION AUDIT HISTORY MODAL (Private Administrator Trail)          */}
      {/* ==================================================================== */}
      {auditModalData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="w-full max-w-2xl rounded-3xl bg-white border border-slate-200 shadow-2xl p-6 sm:p-7 space-y-4 animate-in fade-in zoom-in-95 duration-150 max-h-[85vh] flex flex-col">
            {/* Header */}
            <div className="flex items-start justify-between pb-3 border-b border-slate-100 shrink-0">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-lg font-bold text-slate-900">
                    Moderation Audit History
                  </h3>
                  <span className="rounded-full bg-purple-100 text-purple-800 text-[10px] font-bold px-2.5 py-0.5">
                    Private Audit Log
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-0.5">
                  {auditModalData.event
                    ? `Chronological records for "${auditModalData.event.title}"`
                    : 'All moderation actions across this organization'}
                </p>
              </div>
              <button
                type="button"
                onClick={handleCloseAuditHistory}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Security notice - Simplified as requested */}
            <div className="rounded-xl border border-purple-200 bg-purple-50/60 p-3 text-[11px] text-purple-900 flex items-center gap-2 shrink-0">
              <svg className="h-4 w-4 text-purple-600 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
              <span>Only college administrators can view this history.</span>
            </div>

            {/* Audit Entries List */}
            <div className="flex-1 overflow-y-auto space-y-3 pr-1">
              {isAuditLoading ? (
                <div className="py-12 text-center text-xs text-slate-500 space-y-2">
                  <div className="mx-auto h-6 w-6 animate-spin rounded-full border-2 border-purple-600 border-t-transparent"></div>
                  <div>Loading confidential audit history...</div>
                </div>
              ) : auditEventsHistory.length === 0 ? (
                <div className="py-12 text-center text-xs text-slate-500">
                  No moderation actions recorded for this selection yet.
                </div>
              ) : (
                auditEventsHistory.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-2xl border border-slate-200 bg-slate-50/50 p-4 space-y-2 text-xs"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider ${
                            item.action === 'block'
                              ? 'bg-rose-100 text-rose-800 border border-rose-300'
                              : item.action === 'cancel'
                              ? 'bg-amber-100 text-amber-900 border border-amber-300'
                              : 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                          }`}
                        >
                          {item.action}
                        </span>
                        {!auditModalData.event && item.event_title && (
                          <span className="font-bold text-slate-800">
                            {item.event_title}
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-slate-500 font-mono">
                        {formatDate(item.created_at)}
                      </div>
                    </div>

                    {/* Reason card */}
                    <div className="rounded-xl bg-white border border-slate-200 p-3 text-slate-800">
                      <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                        Private Reason:
                      </div>
                      <p className="italic leading-relaxed">
                        "{item.reason}"
                      </p>
                    </div>

                    <div className="text-[11px] text-slate-500 flex items-center justify-between pt-1">
                      <span>Moderator: <strong className="text-slate-700">{item.moderator_email || 'Administrator'}</strong></span>
                      <span className="font-mono text-[10px] text-slate-400">ID: {item.id.slice(0, 8)}...</span>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Footer */}
            <div className="pt-3 border-t border-slate-100 flex justify-end shrink-0">
              <button
                type="button"
                onClick={handleCloseAuditHistory}
                className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
