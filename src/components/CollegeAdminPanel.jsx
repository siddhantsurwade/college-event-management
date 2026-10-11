import React, { useState, useEffect, useMemo } from 'react'
import { fetchCollegeAdminPanelData } from '../lib/supabase'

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

  const organizationId = profile?.organizationId

  // Load college admin panel data
  useEffect(() => {
    let isMounted = true

    if (!profile?.isOrgAdmin || !organizationId) {
      return
    }

    fetchCollegeAdminPanelData(organizationId)
      .then((res) => {
        if (!isMounted) return
        if (res.error) {
          setErrorMessage(res.error)
        } else {
          setPanelData(res.data)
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

  const hostingGroups = panelData?.hosting_groups || []

  // Extract unique categories for filtering
  const categories = useMemo(() => {
    const cats = new Set(hostingGroups.map((g) => g.category).filter(Boolean))
    return ['All', ...Array.from(cats).sort()]
  }, [panelData]) // eslint-disable-line react-hooks/exhaustive-deps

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
              <span>College Administrator Portal (Read-Only)</span>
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

        {/* Read-Only Notice Bar */}
        <div className="mt-6 rounded-2xl bg-purple-900/40 border border-purple-500/20 px-4 py-3 flex items-center gap-3 text-xs text-purple-200">
          <svg className="h-5 w-5 shrink-0 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
          </svg>
          <div>
            <strong className="text-white">Milestone 4 — Scope Notice:</strong> This view is strictly read-only.
            Assignment reassignment, organizer invitations, group creation, and event moderation workflows will be enabled in subsequent milestones.
          </div>
        </div>
      </div>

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
          <h2 className="text-lg font-bold text-slate-900">Failed to Load Administrator Directory</h2>
          <p className="mt-1 text-xs text-slate-600">{errorMessage}</p>
          <button
            onClick={() => setReloadTrigger((r) => r + 1)}
            className="mt-4 px-4 py-2 rounded-xl bg-indigo-600 text-xs font-semibold text-white hover:bg-indigo-700 transition-all cursor-pointer"
          >
            Retry
          </button>
        </div>
      ) : (
        <>
          {/* Key Metric Overview Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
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
                <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">Unassigned Groups</span>
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                  <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                  </svg>
                </span>
              </div>
              <div className="mt-2 text-2xl font-bold text-amber-600">{metrics.unassignedGroups}</div>
              <p className="mt-1 text-[11px] text-slate-500">Require organizer allocation</p>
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
              <div className="mt-2 text-2xl font-bold text-purple-600">{metrics.totalEvents}</div>
              <p className="mt-1 text-[11px] text-slate-500">Active records in database</p>
            </div>
          </div>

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
                  Users with campus-wide oversight across all hosting groups and events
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

                        {/* Event Count Badges */}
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
                            Assignment ID, User UUID & Email verified
                          </span>
                        </div>

                        {organizers.length === 0 ? (
                          <div className="rounded-2xl border border-amber-200/80 bg-amber-50/50 p-4 flex items-center gap-3">
                            <svg className="h-5 w-5 shrink-0 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                            </svg>
                            <div className="text-xs text-amber-900">
                              <span className="font-semibold">Unassigned:</span> No club organizers are currently assigned to {group.name}. Organization administrators retain direct draft and publication privileges for this group.
                            </div>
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
                                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize ${
                                          org.role === 'lead'
                                            ? 'bg-indigo-100 text-indigo-800 border border-indigo-200'
                                            : 'bg-teal-100 text-teal-800 border border-teal-200'
                                        }`}
                                      >
                                        {org.role}
                                      </span>
                                    </td>
                                    <td className="py-3 px-4 text-slate-600">
                                      {formatDate(org.created_at)}
                                    </td>
                                    <td className="py-3 px-4 text-slate-400 font-mono text-[10px]">
                                      {org.user_id.slice(0, 8)}...{org.user_id.slice(-4)}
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
    </div>
  )
}
