import React, { useState } from 'react'
import { isoToIstInput, istInputToIso } from '../utils/dateUtils'
import {
  saveOrganizerEvent,
  isValidUrl,
  getCurrentUserSession,
  fetchOrganizerProfile,
} from '../lib/supabase'

export function EventForm({
  event = null, // null for create, object for edit
  authorizedGroups = [],
  organizationId = null,
  onRefreshProfile = null,
  onSaveSuccess,
  onCancel,
}) {
  const isEditing = Boolean(event && event.uuid)
  const isBlocked = Boolean(event && event.isBlocked)
  const isCancelled = Boolean(isEditing && event?.status === 'cancelled')

  // Initialize form state
  const [formData, setFormData] = useState({
    title: event?.title || '',
    hostingGroupId: event?.hostingGroupId || authorizedGroups[0]?.id || '',
    category: event?.category || 'Workshops',
    startsAt: event?.startsAt ? isoToIstInput(event.startsAt) : '',
    endsAt: event?.endsAt ? isoToIstInput(event.endsAt) : '',
    location: event?.location || '',
    venueType: event?.venueType || 'Seminar Hall',
    shortDescription: event?.shortDescription || '',
    description: event?.description || '',
    highlights: Array.isArray(event?.highlights) ? event.highlights.join('\n') : '',
    registrationUrl: event?.registrationUrl || '',
    registrationLabel: event?.registrationLabel || '',
    facultyCoordinator: event?.facultyCoordinator || '',
    studentLead: event?.studentLead || '',
    capacity: event?.capacity || '',
    eligibility: event?.eligibility || '',
    status: event?.status || 'draft',
  })

  const [fieldErrors, setFieldErrors] = useState({})
  const [serverError, setServerError] = useState(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const validate = () => {
    const errors = {}

    if (!formData.title.trim()) {
      errors.title = 'Event title is required.'
    }

    if (!formData.hostingGroupId) {
      errors.hostingGroupId = 'Please select the hosting group.'
    }

    if (!formData.startsAt) {
      errors.startsAt = 'Start date and time is required.'
    }

    if (!formData.endsAt) {
      errors.endsAt = 'End date and time is required.'
    } else if (formData.startsAt) {
      const startMs = new Date(formData.startsAt).getTime()
      const endMs = new Date(formData.endsAt).getTime()
      if (endMs <= startMs) {
        errors.endsAt = 'End time must be after start time.'
      }
    }

    if (!formData.location.trim()) {
      errors.location = 'Event location/venue is required.'
    }

    if (!formData.shortDescription.trim()) {
      errors.shortDescription = 'A brief summary is required for event cards.'
    }

    if (formData.registrationUrl.trim() && !isValidUrl(formData.registrationUrl)) {
      errors.registrationUrl = 'Please provide a valid web address starting with http:// or https://'
    }

    setFieldErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleAction = async (targetStatus) => {
    if (isBlocked) return
    setServerError(null)

    if (!validate()) return

    setIsSubmitting(true)

    try {
      // Split highlights by line break and trim
      const highlightsArray = formData.highlights
        ? formData.highlights
            .split('\n')
            .map((s) => s.trim())
            .filter(Boolean)
        : []

      const payload = {
        id: event?.uuid || undefined,
        organization_id: organizationId || authorizedGroups.find((g) => g.id === formData.hostingGroupId)?.organization_id,
        hosting_group_id: formData.hostingGroupId,
        title: formData.title,
        category: formData.category,
        status: targetStatus,
        starts_at: istInputToIso(formData.startsAt),
        ends_at: istInputToIso(formData.endsAt),
        location: formData.location,
        venue_type: formData.venueType,
        short_description: formData.shortDescription,
        description: formData.description || null,
        highlights: highlightsArray,
        registration_url: formData.registrationUrl.trim() || null,
        registration_label: formData.registrationLabel.trim() || null,
        faculty_coordinator: formData.facultyCoordinator.trim() || null,
        student_lead: formData.studentLead.trim() || null,
        capacity: formData.capacity.trim() || null,
        eligibility: formData.eligibility.trim() || null,
      }

      const result = await saveOrganizerEvent(payload, !isEditing)

      if (result.error) {
        let message = result.error
        let isRevokedConfirmed = false

        // Handle zero-row updates or permission errors
        if (result.zeroRows || result.error?.includes('unavailable') || result.error?.includes('coerce')) {
          try {
            // Refresh permissions to verify if this user was removed from the hosting group
            let freshProfile = null
            if (onRefreshProfile) {
              freshProfile = await onRefreshProfile()
            } else {
              const { user: currentAuthUser } = await getCurrentUserSession()
              if (currentAuthUser?.id) {
                freshProfile = await fetchOrganizerProfile(currentAuthUser.id)
              }
            }

            if (freshProfile) {
              const stillHasGroup =
                Boolean(freshProfile.isOrgAdmin) ||
                Boolean(freshProfile.groups?.some((g) => g.id === formData.hostingGroupId))

              if (!stillHasGroup) {
                isRevokedConfirmed = true
              }
            }
          } catch (profileErr) {
            console.warn('[CampusPulse] Error checking refreshed permissions:', profileErr)
          }

          if (isRevokedConfirmed) {
            message = 'Your organizer access for this group was revoked. You no longer have permission to edit this event.'
          } else {
            message = 'This event is unavailable or you no longer have permission to edit it.'
          }
        }

        setServerError(message)
        setIsSubmitting(false)
        return
      } else {
        setIsSubmitting(false)
        if (onSaveSuccess) {
          onSaveSuccess(result.event)
        }
      }
    } catch (err) {
      setServerError(err.message || 'Failed to save event.')
      setIsSubmitting(false)
    }
  }

  return (
    <div className="mx-auto max-w-4xl py-6 px-4 sm:px-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-6 border-b border-slate-200 gap-4">
        <div>
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800 transition-colors mb-2 cursor-pointer"
          >
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Back to Dashboard
          </button>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            {isBlocked
              ? 'View Blocked Event (Read Only)'
              : isCancelled
              ? 'View Cancelled Event (Read Only)'
              : isEditing
              ? 'Edit Event'
              : 'Create New Campus Event'}
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            {isBlocked
              ? 'This event is read-only because of an active administrative block'
              : isCancelled
              ? 'This event is read-only because it has been officially cancelled'
              : 'Manage details, scheduling, and publication for your student organization'}
          </p>
        </div>

        {/* Status indicator badge */}
        {isEditing && (
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-500 font-medium">Status:</span>
            {isBlocked ? (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-rose-100 text-rose-800 border border-rose-300">
                <span className="h-2 w-2 rounded-full bg-rose-600 animate-pulse"></span>
                Moderation Blocked
              </span>
            ) : formData.status === 'published' ? (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 border border-emerald-300">
                <span className="h-2 w-2 rounded-full bg-emerald-600"></span>
                Published
              </span>
            ) : formData.status === 'cancelled' ? (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-700 border border-slate-300">
                Cancelled
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-800 border border-amber-300">
                Draft
              </span>
            )}
          </div>
        )}
      </div>

      {/* Moderation Block Warning Alert */}
      {isBlocked && (
        <div className="mt-6 rounded-2xl bg-rose-50 border-2 border-rose-200 p-5 text-rose-900 shadow-xs">
          <div className="flex items-start gap-3">
            <div className="rounded-xl bg-rose-100 p-2 text-rose-600 shrink-0">
              <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <div>
              <h3 className="text-sm font-bold text-rose-900">Administrative Moderation Block Active</h3>
              <p className="mt-1 text-xs text-rose-800 leading-relaxed">
                This event has been placed under a moderation block by Campus Administration. As a club administrator, you cannot modify, publish, or permanently delete this record. Please contact the Student Welfare Board or Dean of Academics for policy review.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Cancelled Event Warning Alert */}
      {isCancelled && !isBlocked && (
        <div className="mt-6 rounded-2xl bg-amber-50 border-2 border-amber-200 p-5 text-amber-900 shadow-xs">
          <div className="flex items-start gap-3">
            <div className="rounded-xl bg-amber-100 p-2 text-amber-600 shrink-0">
              <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <div>
              <h3 className="text-sm font-bold text-amber-900">Event is Marked as Cancelled</h3>
              <p className="mt-1 text-xs text-amber-800 leading-relaxed">
                This event has been officially cancelled. Cancelled events cannot be edited, published, or returned to draft.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Server Error Alert */}
      {serverError && (
        <div className="mt-6 rounded-2xl bg-rose-50 border border-rose-200 p-4 sm:p-5 text-xs text-rose-800 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-start gap-3">
              <svg className="h-5 w-5 shrink-0 text-rose-600 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <div>
                <p className="font-bold text-sm text-rose-900">Unable to Save Event</p>
                <p className="mt-1 text-xs text-rose-700 leading-relaxed">{serverError}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={onCancel}
              className="shrink-0 inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 text-white font-semibold text-xs hover:bg-slate-800 transition-all cursor-pointer shadow-xs"
            >
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
              <span>Return to Dashboard</span>
            </button>
          </div>
        </div>
      )}

      {/* Main Event Form Card */}
      <form onSubmit={(e) => e.preventDefault()} className="mt-6 space-y-6">
        <div className="rounded-3xl border border-slate-200/90 bg-white p-6 sm:p-8 shadow-xs space-y-6">
          <h2 className="text-base font-bold text-slate-900 pb-3 border-b border-slate-100">
            Basic Event Information
          </h2>

          {/* Title */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1" htmlFor="event-title">
              Event Title <span className="text-rose-500">*</span>
            </label>
            <input
              id="event-title"
              type="text"
              disabled={isBlocked || isSubmitting}
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="e.g. Hands-on Workshop: Practical Machine Learning with Python"
              className={`w-full rounded-xl border px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all ${
                fieldErrors.title ? 'border-rose-400 bg-rose-50/20' : 'border-slate-300 focus:border-indigo-500'
              } disabled:bg-slate-100 disabled:text-slate-500`}
            />
            {fieldErrors.title && <p className="mt-1 text-xs text-rose-600">{fieldErrors.title}</p>}
          </div>

          {/* Hosting Group & Category */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1" htmlFor="event-hosting-group">
                Hosting Organization / Club <span className="text-rose-500">*</span>
              </label>
              <select
                id="event-hosting-group"
                disabled={isBlocked || isSubmitting || isEditing} // Prevent group tampering on edit
                value={formData.hostingGroupId}
                onChange={(e) => setFormData({ ...formData, hostingGroupId: e.target.value })}
                className={`w-full rounded-xl border px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all ${
                  fieldErrors.hostingGroupId ? 'border-rose-400 bg-rose-50/20' : 'border-slate-300 focus:border-indigo-500'
                } disabled:bg-slate-100 disabled:text-slate-500`}
              >
                {authorizedGroups.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.name} ({g.department || g.category})
                  </option>
                ))}
              </select>
              {isEditing && (
                <p className="mt-1 text-[11px] text-slate-500">
                  Hosting group is locked to prevent cross-group privilege reassignments.
                </p>
              )}
              {fieldErrors.hostingGroupId && (
                <p className="mt-1 text-xs text-rose-600">{fieldErrors.hostingGroupId}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1" htmlFor="event-category">
                Category <span className="text-rose-500">*</span>
              </label>
              <select
                id="event-category"
                disabled={isBlocked || isSubmitting}
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all disabled:bg-slate-100 disabled:text-slate-500"
              >
                <option value="Workshops">Workshops</option>
                <option value="Technical Fest">Technical Fest</option>
                <option value="Sports">Sports</option>
                <option value="NSS Volunteering">NSS Volunteering</option>
                <option value="Cultural">Cultural</option>
                <option value="Seminar">Seminar</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </div>

          {/* Schedule (Asia/Kolkata IST) */}
          <div className="pt-2">
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs font-semibold text-slate-700">
                Date & Schedule (Indian Standard Time • Asia/Kolkata) <span className="text-rose-500">*</span>
              </span>
              <span className="text-[11px] text-indigo-600 font-medium">UTC+05:30 (IST)</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] text-slate-500 mb-1" htmlFor="event-starts-at">
                  Starts At (Date & Time)
                </label>
                <input
                  id="event-starts-at"
                  type="datetime-local"
                  disabled={isBlocked || isSubmitting}
                  value={formData.startsAt}
                  onChange={(e) => setFormData({ ...formData, startsAt: e.target.value })}
                  className={`w-full rounded-xl border px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all ${
                    fieldErrors.startsAt ? 'border-rose-400 bg-rose-50/20' : 'border-slate-300 focus:border-indigo-500'
                  } disabled:bg-slate-100 disabled:text-slate-500`}
                />
                {fieldErrors.startsAt && (
                  <p className="mt-1 text-xs text-rose-600">{fieldErrors.startsAt}</p>
                )}
              </div>

              <div>
                <label className="block text-[11px] text-slate-500 mb-1" htmlFor="event-ends-at">
                  Ends At (Date & Time)
                </label>
                <input
                  id="event-ends-at"
                  type="datetime-local"
                  disabled={isBlocked || isSubmitting}
                  value={formData.endsAt}
                  onChange={(e) => setFormData({ ...formData, endsAt: e.target.value })}
                  className={`w-full rounded-xl border px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all ${
                    fieldErrors.endsAt ? 'border-rose-400 bg-rose-50/20' : 'border-slate-300 focus:border-indigo-500'
                  } disabled:bg-slate-100 disabled:text-slate-500`}
                />
                {fieldErrors.endsAt && (
                  <p className="mt-1 text-xs text-rose-600">{fieldErrors.endsAt}</p>
                )}
              </div>
            </div>
          </div>

          {/* Location & Venue Type */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1" htmlFor="event-location">
                Venue Location <span className="text-rose-500">*</span>
              </label>
              <input
                id="event-location"
                type="text"
                disabled={isBlocked || isSubmitting}
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                placeholder="e.g. Main Auditorium, Room 302, Sports Arena"
                className={`w-full rounded-xl border px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all ${
                  fieldErrors.location ? 'border-rose-400 bg-rose-50/20' : 'border-slate-300 focus:border-indigo-500'
                } disabled:bg-slate-100 disabled:text-slate-500`}
              />
              {fieldErrors.location && (
                <p className="mt-1 text-xs text-rose-600">{fieldErrors.location}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1" htmlFor="event-venue-type">
                Venue Type
              </label>
              <input
                id="event-venue-type"
                type="text"
                disabled={isBlocked || isSubmitting}
                value={formData.venueType}
                onChange={(e) => setFormData({ ...formData, venueType: e.target.value })}
                placeholder="e.g. Auditorium, Seminar Hall, Lab, Ground"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all disabled:bg-slate-100 disabled:text-slate-500"
              />
            </div>
          </div>
        </div>

        {/* Descriptions & Highlights Card */}
        <div className="rounded-3xl border border-slate-200/90 bg-white p-6 sm:p-8 shadow-xs space-y-6">
          <h2 className="text-base font-bold text-slate-900 pb-3 border-b border-slate-100">
            Event Description & Content
          </h2>

          {/* Short Description */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1" htmlFor="event-short-desc">
              Short Description (Card Summary) <span className="text-rose-500">*</span>
            </label>
            <textarea
              id="event-short-desc"
              rows="2"
              disabled={isBlocked || isSubmitting}
              value={formData.shortDescription}
              onChange={(e) => setFormData({ ...formData, shortDescription: e.target.value })}
              placeholder="A concise 1-2 sentence overview shown on the public events listing cards."
              className={`w-full rounded-xl border px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all ${
                fieldErrors.shortDescription ? 'border-rose-400 bg-rose-50/20' : 'border-slate-300 focus:border-indigo-500'
              } disabled:bg-slate-100 disabled:text-slate-500`}
            ></textarea>
            {fieldErrors.shortDescription && (
              <p className="mt-1 text-xs text-rose-600">{fieldErrors.shortDescription}</p>
            )}
          </div>

          {/* Full Description */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1" htmlFor="event-full-desc">
              Detailed Description
            </label>
            <textarea
              id="event-full-desc"
              rows="5"
              disabled={isBlocked || isSubmitting}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Comprehensive details, event overview, prerequisites, what attendees should bring, etc."
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all disabled:bg-slate-100 disabled:text-slate-500"
            ></textarea>
          </div>

          {/* Highlights */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1" htmlFor="event-highlights">
              Key Highlights (One bullet point per line)
            </label>
            <textarea
              id="event-highlights"
              rows="3"
              disabled={isBlocked || isSubmitting}
              value={formData.highlights}
              onChange={(e) => setFormData({ ...formData, highlights: e.target.value })}
              placeholder="Hands-on coding exercises&#10;Certificate of participation provided&#10;Open Q&A with industry guests"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all disabled:bg-slate-100 disabled:text-slate-500"
            ></textarea>
          </div>
        </div>

        {/* Registration & Contacts Card */}
        <div className="rounded-3xl border border-slate-200/90 bg-white p-6 sm:p-8 shadow-xs space-y-6">
          <h2 className="text-base font-bold text-slate-900 pb-3 border-b border-slate-100">
            Registration & Coordination
          </h2>

          {/* External Registration Link */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1" htmlFor="event-reg-url">
                External Registration URL (Optional)
              </label>
              <input
                id="event-reg-url"
                type="url"
                disabled={isBlocked || isSubmitting}
                value={formData.registrationUrl}
                onChange={(e) => setFormData({ ...formData, registrationUrl: e.target.value })}
                placeholder="https://unstop.com/o/..."
                className={`w-full rounded-xl border px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all ${
                  fieldErrors.registrationUrl ? 'border-rose-400 bg-rose-50/20' : 'border-slate-300 focus:border-indigo-500'
                } disabled:bg-slate-100 disabled:text-slate-500`}
              />
              {fieldErrors.registrationUrl && (
                <p className="mt-1 text-xs text-rose-600">{fieldErrors.registrationUrl}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1" htmlFor="event-reg-label">
                Registration Button Label
              </label>
              <input
                id="event-reg-label"
                type="text"
                disabled={isBlocked || isSubmitting}
                value={formData.registrationLabel}
                onChange={(e) => setFormData({ ...formData, registrationLabel: e.target.value })}
                placeholder="e.g. Register on Unstop, Apply as Volunteer"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all disabled:bg-slate-100 disabled:text-slate-500"
              />
            </div>
          </div>

          {/* Coordinators */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1" htmlFor="event-faculty-coord">
                Faculty Coordinator
              </label>
              <input
                id="event-faculty-coord"
                type="text"
                disabled={isBlocked || isSubmitting}
                value={formData.facultyCoordinator}
                onChange={(e) => setFormData({ ...formData, facultyCoordinator: e.target.value })}
                placeholder="e.g. Dr. R. Sharma (Associate Professor)"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all disabled:bg-slate-100 disabled:text-slate-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1" htmlFor="event-student-lead">
                Student Lead / Organizer
              </label>
              <input
                id="event-student-lead"
                type="text"
                disabled={isBlocked || isSubmitting}
                value={formData.studentLead}
                onChange={(e) => setFormData({ ...formData, studentLead: e.target.value })}
                placeholder="e.g. Priya Patel (Vice President, Coding Society)"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all disabled:bg-slate-100 disabled:text-slate-500"
              />
            </div>
          </div>

          {/* Capacity & Eligibility */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1" htmlFor="event-capacity">
                Capacity / Seating Limit
              </label>
              <input
                id="event-capacity"
                type="text"
                disabled={isBlocked || isSubmitting}
                value={formData.capacity}
                onChange={(e) => setFormData({ ...formData, capacity: e.target.value })}
                placeholder="e.g. 100 Seats (First-come first-served)"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all disabled:bg-slate-100 disabled:text-slate-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1" htmlFor="event-eligibility">
                Eligibility
              </label>
              <input
                id="event-eligibility"
                type="text"
                disabled={isBlocked || isSubmitting}
                value={formData.eligibility}
                onChange={(e) => setFormData({ ...formData, eligibility: e.target.value })}
                placeholder="e.g. Open to all branches & batches"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all disabled:bg-slate-100 disabled:text-slate-500"
              />
            </div>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex flex-col-reverse sm:flex-row items-center justify-between gap-4 pt-4">
          <button
            type="button"
            onClick={onCancel}
            disabled={isSubmitting}
            className="w-full sm:w-auto px-5 py-2.5 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-100 focus:outline-none transition-colors cursor-pointer"
          >
            {isBlocked || isCancelled ? 'Return to Dashboard' : 'Cancel & Discard'}
          </button>

          {!isBlocked && !isCancelled && (
            <div className="flex flex-col sm:flex-row items-center gap-3 w-full sm:w-auto">
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => handleAction('draft')}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-slate-800 shadow-xs hover:bg-slate-50 active:bg-slate-100 disabled:opacity-50 transition-all cursor-pointer"
              >
                {isSubmitting ? 'Saving...' : 'Save as Draft'}
              </button>

              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => handleAction('published')}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-indigo-600 text-xs font-semibold text-white shadow-md shadow-indigo-600/20 hover:bg-indigo-700 active:bg-indigo-800 disabled:opacity-50 transition-all cursor-pointer"
              >
                {isSubmitting ? (
                  <>
                    <svg className="animate-spin h-3.5 w-3.5 text-white" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"></path>
                    </svg>
                    <span>Saving...</span>
                  </>
                ) : (
                  <span>Publish Event</span>
                )}
              </button>
            </div>
          )}
        </div>
      </form>
    </div>
  )
}
