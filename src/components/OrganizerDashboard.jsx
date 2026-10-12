import React, { useState, useEffect, useTransition } from 'react'
import {
  fetchOrganizerDashboardEvents,
  publishEvent,
  unpublishEvent,
  cancelEvent,
} from '../lib/supabase'
import { formatIstRange } from '../utils/dateUtils'

export function OrganizerDashboard({
  user,
  profile,
  onCreateEvent,
  onEditEvent,
  onAdminPanelClick,
  onSignOut,
  onBackToEvents,
}) {
  const [events, setEvents] = useState([])
  const managedGroups = profile?.groups || []
  const managedGroupIds = managedGroups.map((g) => g.id)
  const groupIdsKey = managedGroupIds.join(',')

  const [isLoading, setIsLoading] = useState(() => managedGroupIds.length > 0)
  const [errorMessage, setErrorMessage] = useState(null)
  const [successToast, setSuccessToast] = useState(null)
  const [actionLoadingId, setActionLoadingId] = useState(null)
  const [statusFilter, setStatusFilter] = useState('all') // 'all' | 'draft' | 'published' | 'cancelled' | 'blocked'
  const [, startTransition] = useTransition()

  const reloadDashboardEvents = async () => {
    if (managedGroupIds.length === 0) {
      setEvents([])
      return
    }

    try {
      const result = await fetchOrganizerDashboardEvents(managedGroupIds)
      if (result.error) {
        setErrorMessage(result.error)
      } else {
        setEvents(result.events || [])
      }
    } catch (err) {
      setErrorMessage(err.message || 'Failed to load events.')
    }
  }

  useEffect(() => {
    let isMounted = true

    if (!groupIdsKey) {
      return
    }

    const targetGroupIds = groupIdsKey.split(',')
    fetchOrganizerDashboardEvents(targetGroupIds)
      .then((result) => {
        if (!isMounted) return
        if (result.error) {
          setErrorMessage(result.error)
        } else {
          setEvents(result.events || [])
        }
      })
      .catch((err) => {
        if (!isMounted) return
        setErrorMessage(err.message || 'Failed to load events.')
      })
      .finally(() => {
        if (isMounted) {
          setIsLoading(false)
        }
      })

    return () => {
      isMounted = false
    }
  }, [groupIdsKey])

  const showToast = (message) => {
    setSuccessToast(message)
    setTimeout(() => {
      setSuccessToast(null)
    }, 4000)
  }

  // Quick Action: Publish Draft Event
  const handlePublish = async (event) => {
    setActionLoadingId(event.uuid)
    setErrorMessage(null)
    try {
      const result = await publishEvent(event.uuid)
      if (result.error) {
        setErrorMessage(`Publish failed: ${result.error}`)
      } else {
        showToast(`"${event.title}" has been published and is now live!`)
        startTransition(() => {
          reloadDashboardEvents()
        })
      }
    } catch (err) {
      setErrorMessage(err.message || 'Error publishing event.')
    } finally {
      setActionLoadingId(null)
    }
  }

  // Quick Action: Unpublish (Return to Draft)
  const handleUnpublish = async (event) => {
    if (!window.confirm(`Unpublish "${event.title}"?\n\nIt will be returned to draft status and hidden from public visitors immediately.`)) {
      return
    }

    setActionLoadingId(event.uuid)
    setErrorMessage(null)
    try {
      const result = await unpublishEvent(event.uuid)
      if (result.error) {
        setErrorMessage(`Unpublish failed: ${result.error}`)
      } else {
        showToast(`"${event.title}" returned to draft. Hidden from public view.`)
        startTransition(() => {
          reloadDashboardEvents()
        })
      }
    } catch (err) {
      setErrorMessage(err.message || 'Error unpublishing event.')
    } finally {
      setActionLoadingId(null)
    }
  }

  // Quick Action: Cancel Event
  const handleCancel = async (event) => {
    if (!window.confirm(`Mark "${event.title}" as cancelled?\n\nStudents will see that this event is cancelled.`)) {
      return
    }

    setActionLoadingId(event.uuid)
    setErrorMessage(null)
    try {
      const result = await cancelEvent(event.uuid)
      if (result.error) {
        setErrorMessage(`Cancellation failed: ${result.error}`)
      } else {
        showToast(`"${event.title}" is marked as cancelled.`)
        startTransition(() => {
          reloadDashboardEvents()
        })
      }
    } catch (err) {
      setErrorMessage(err.message || 'Error cancelling event.')
    } finally {
      setActionLoadingId(null)
    }
  }

  // If user has NO assigned groups
  if (!profile?.isAuthorized && !isLoading) {
    return (
      <div className="mx-auto max-w-2xl py-12 px-4 sm:px-6">
        <div className="rounded-3xl border border-rose-200 bg-white p-8 sm:p-12 text-center shadow-xs">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
            <svg className="h-8 w-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
          </div>
          <h2 className="text-xl font-bold text-slate-900">Access Denied: No Organizer Role Assigned</h2>
          <p className="mt-2 text-sm text-slate-600 leading-relaxed">
            You are signed in as <span className="font-semibold text-slate-800">{user?.email}</span>, but your account is not currently assigned to any campus student organization or department.
          </p>
          <div className="mt-4 rounded-2xl bg-amber-50 border border-amber-200 p-4 text-xs text-amber-900 text-left leading-relaxed">
            <span className="font-bold">Security Notice:</span> In CampusPulse, signing in alone does not grant event publishing access. Permissions are strictly assigned by college administrators in the database. If you are a recognized student club lead, please request access from the Dean of Student Welfare.
          </div>
          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              onClick={onBackToEvents}
              className="w-full sm:w-auto px-5 py-2.5 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
            >
              Browse Public Events
            </button>
            <button
              onClick={onSignOut}
              className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-rose-600 text-xs font-semibold text-white hover:bg-rose-700 transition-colors cursor-pointer"
            >
              Sign Out
            </button>
          </div>
        </div>
      </div>
    )
  }

  // Filter events by tab
  const filteredEvents = events.filter((ev) => {
    if (statusFilter === 'all') return true
    if (statusFilter === 'blocked') return ev.isBlocked
    if (statusFilter === 'draft') return !ev.isBlocked && ev.status === 'draft'
    if (statusFilter === 'published') return !ev.isBlocked && ev.status === 'published'
    if (statusFilter === 'cancelled') return !ev.isBlocked && ev.status === 'cancelled'
    return true
  })

  return (
    <div className="space-y-8 pb-12">
      {/* Toast Notification */}
      {successToast && (
        <div className="fixed bottom-6 right-6 z-50 rounded-2xl bg-slate-900 text-white px-5 py-3 shadow-xl flex items-center gap-3 text-xs font-medium animate-bounce">
          <svg className="h-4 w-4 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
          </svg>
          <span>{successToast}</span>
        </div>
      )}

      {/* Organizer Banner & Header */}
      <div className="rounded-3xl border border-slate-200/90 bg-linear-to-r from-slate-900 via-indigo-950 to-slate-900 text-white p-6 sm:p-8 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-indigo-500/20 border border-indigo-400/30 px-3 py-1 text-xs font-semibold text-indigo-300 mb-3">
              <span className="h-2 w-2 rounded-full bg-emerald-400"></span>
              {profile?.isOrgAdmin ? 'Organization Administrator' : 'Club Administrator Portal'}
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Organizer Dashboard
            </h1>
            <p className="mt-1 text-xs sm:text-sm text-slate-300">
              Signed in as <span className="font-semibold text-white">{user?.email}</span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {profile?.isOrgAdmin && (
              <button
                onClick={onAdminPanelClick}
                className="inline-flex items-center gap-2 rounded-xl bg-purple-600 px-4 py-2.5 text-xs font-semibold text-white shadow-md shadow-purple-600/25 hover:bg-purple-500 active:bg-purple-700 transition-all cursor-pointer"
              >
                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
                <span>College Admin Directory</span>
              </button>
            )}
            <button
              onClick={onCreateEvent}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-500 px-5 py-2.5 text-xs font-semibold text-white shadow-md shadow-indigo-500/25 hover:bg-indigo-400 active:bg-indigo-600 transition-all cursor-pointer"
            >
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
              </svg>
              Create New Event
            </button>
            <button
              onClick={onSignOut}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-800/80 px-4 py-2.5 text-xs font-semibold text-slate-200 hover:bg-slate-700 hover:text-white transition-all cursor-pointer"
            >
              Sign Out
            </button>
          </div>
        </div>
      </div>

      {/* Managed Groups Section */}
      <div className="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-xs space-y-3">
        <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
          Your Authorized Student Groups & Departments ({managedGroups.length})
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {managedGroups.map((g) => (
            <div
              key={g.id}
              className="rounded-2xl border border-slate-200 bg-slate-50/60 p-4 hover:border-indigo-200 transition-colors"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 leading-snug">{g.name}</h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {g.department || g.category}
                  </p>
                </div>
                <span className="shrink-0 text-[10px] font-semibold px-2.5 py-0.5 rounded-full bg-indigo-100 text-indigo-800 border border-indigo-200">
                  {g.role === 'coordinator' ? 'Club Coordinator / Co-organizer' : g.role === 'lead' ? 'Lead Organizer' : g.role || 'Organizer'}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Error banner if fetching failed */}
      {errorMessage && (
        <div className="rounded-2xl bg-rose-50 border border-rose-200 p-4 text-xs text-rose-800">
          <div className="flex items-start gap-2.5">
            <svg className="h-4 w-4 shrink-0 text-rose-600 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <div>
              <p className="font-semibold">Operation Error</p>
              <p className="mt-0.5">{errorMessage}</p>
            </div>
          </div>
        </div>
      )}

      {/* Events Management Header & Filter Tabs */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-slate-900">
              Group Events ({filteredEvents.length})
            </h2>
            <p className="text-xs text-slate-500">
              Manage publication status, review drafts, and monitor moderation states
            </p>
          </div>

          {/* Filter Tabs */}
          <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-2xl bg-slate-200/70 text-xs font-semibold">
            {[
              { id: 'all', label: 'All' },
              { id: 'draft', label: 'Drafts' },
              { id: 'published', label: 'Published' },
              { id: 'cancelled', label: 'Cancelled' },
              { id: 'blocked', label: 'Blocked' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setStatusFilter(tab.id)}
                className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer ${
                  statusFilter === tab.id
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Event List / Table */}
        {isLoading ? (
          <div className="rounded-3xl border border-slate-200 bg-white p-12 text-center text-xs text-slate-500 animate-pulse">
            Loading your club events from database...
          </div>
        ) : filteredEvents.length === 0 ? (
          <div className="rounded-3xl border border-slate-200 bg-white p-12 text-center space-y-3">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
              <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            <h3 className="text-sm font-bold text-slate-800">No events found</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              {statusFilter === 'all'
                ? 'Your assigned student groups currently have no events registered. Click "Create New Event" to draft your first workshop or competition.'
                : `No events currently match the "${statusFilter}" filter.`}
            </p>
            {statusFilter === 'all' && (
              <button
                onClick={onCreateEvent}
                className="mt-2 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-indigo-700 transition-all cursor-pointer"
              >
                Create First Event
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {filteredEvents.map((ev) => {
              const isActionLoading = actionLoadingId === ev.uuid
              return (
                <div
                  key={ev.uuid || ev.id}
                  className={`rounded-3xl border bg-white p-5 sm:p-6 transition-shadow shadow-xs hover:shadow-md ${
                    ev.isBlocked
                      ? 'border-rose-300 bg-rose-50/20'
                      : 'border-slate-200/90'
                  }`}
                >
                  <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
                    {/* Left: Event Details */}
                    <div className="space-y-2 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        {/* Status Badge */}
                        {ev.isBlocked ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-rose-100 text-rose-800 border border-rose-300">
                            <span className="h-1.5 w-1.5 rounded-full bg-rose-600 animate-pulse"></span>
                            BLOCKED BY MODERATION
                          </span>
                        ) : ev.status === 'published' ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-100 text-emerald-800 border border-emerald-300">
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-600"></span>
                            Published
                          </span>
                        ) : ev.status === 'cancelled' ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 text-slate-700 border border-slate-300">
                            Cancelled
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-100 text-amber-800 border border-amber-300">
                            <span className="h-1.5 w-1.5 rounded-full bg-amber-600"></span>
                            Draft
                          </span>
                        )}

                        <span className="text-[11px] text-slate-400">•</span>
                        <span className="text-xs font-semibold text-slate-700">{ev.category}</span>
                        <span className="text-[11px] text-slate-400">•</span>
                        <span className="text-xs text-slate-500 font-medium">{ev.organizer}</span>
                      </div>

                      <h3 className="text-base sm:text-lg font-bold text-slate-900 leading-snug">
                        {ev.title}
                      </h3>

                      <p className="text-xs text-slate-600 line-clamp-2">
                        {ev.shortDescription}
                      </p>

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 pt-1">
                        <div className="flex items-center gap-1.5">
                          <svg className="h-3.5 w-3.5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                          </svg>
                          <span>{formatIstRange(ev.startsAt, ev.endsAt)}</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <svg className="h-3.5 w-3.5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                          </svg>
                          <span>{ev.location}</span>
                        </div>
                      </div>

                      {ev.isBlocked && (
                        <div className="mt-2 rounded-xl bg-rose-50 border border-rose-200 p-2.5 text-[11px] text-rose-800 flex items-start gap-2">
                          <svg className="h-4 w-4 shrink-0 text-rose-600 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                          </svg>
                          <span>
                            <strong>Read-Only Notice:</strong> This event is placed under an administrative block. Club admins cannot modify details or unblock it.
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Right: Action Buttons */}
                    <div className="flex flex-wrap lg:flex-col items-center lg:items-end justify-start gap-2 shrink-0 pt-2 lg:pt-0 border-t lg:border-t-0 border-slate-100">
                      {ev.isBlocked ? (
                        <button
                          type="button"
                          onClick={() => onEditEvent(ev)}
                          className="px-4 py-2 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
                        >
                          View Details (Read Only)
                        </button>
                      ) : (
                        <>
                          {/* Edit Button */}
                          <button
                            type="button"
                            onClick={() => onEditEvent(ev)}
                            disabled={isActionLoading}
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 active:bg-slate-100 transition-colors cursor-pointer disabled:opacity-50"
                          >
                            <svg className="h-3.5 w-3.5 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                            </svg>
                            Edit
                          </button>

                          {/* Publish Draft */}
                          {ev.status === 'draft' && (
                            <button
                              type="button"
                              onClick={() => handlePublish(ev)}
                              disabled={isActionLoading}
                              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 text-xs font-semibold text-white hover:bg-emerald-700 active:bg-emerald-800 transition-colors cursor-pointer disabled:opacity-50"
                            >
                              {isActionLoading ? 'Publishing...' : 'Publish'}
                            </button>
                          )}

                          {/* Unpublish back to Draft */}
                          {ev.status === 'published' && (
                            <button
                              type="button"
                              onClick={() => handleUnpublish(ev)}
                              disabled={isActionLoading}
                              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-amber-300 bg-amber-50 text-xs font-semibold text-amber-800 hover:bg-amber-100 transition-colors cursor-pointer disabled:opacity-50"
                            >
                              {isActionLoading ? 'Unpublishing...' : 'Unpublish to Draft'}
                            </button>
                          )}

                          {/* Cancel Event */}
                          {ev.status === 'published' && (
                            <button
                              type="button"
                              onClick={() => handleCancel(ev)}
                              disabled={isActionLoading}
                              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer disabled:opacity-50"
                            >
                              {isActionLoading ? 'Cancelling...' : 'Cancel Event'}
                            </button>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
