import React, { useState } from 'react'

export function EventDetail({ event, onBack, demo = false }) {
  const [copied, setCopied] = useState(false)

  // Fallback if event is not found in demo records
  if (!event) {
    return (
      <div className="py-16 text-center max-w-lg mx-auto">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
          <svg className="h-8 w-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
        </div>
        <h2 className="text-xl font-bold text-slate-800">Event Not Found</h2>
        <p className="mt-2 text-sm text-slate-500">
          The requested event could not be found in the current events catalog. It may have concluded or the link may be mistyped.
        </p>
        <div className="mt-6">
          <button
            onClick={onBack}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-indigo-700 transition-all cursor-pointer"
          >
            ← Return to Upcoming Events
          </button>
        </div>
      </div>
    )
  }

  const handleCopyLink = () => {
    if (typeof window !== 'undefined') {
      const url = `${window.location.origin}${window.location.pathname}#/events/${event.id}`
      navigator.clipboard.writeText(url).then(() => {
        setCopied(true)
        setTimeout(() => setCopied(false), 2500)
      })
    }
  }

  return (
    <div className="space-y-6 pb-16">
      {/* Top Navigation & Direct Share Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs sm:text-sm font-semibold text-slate-700 shadow-xs hover:border-slate-300 hover:bg-slate-50 hover:text-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all cursor-pointer"
        >
          <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          Back to all upcoming events
        </button>

        <button
          onClick={handleCopyLink}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-600 shadow-xs hover:bg-slate-50 hover:text-slate-900 transition-colors cursor-pointer"
          title="Copy direct link to this event"
        >
          <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
          </svg>
          {copied ? 'Direct Link Copied! ✓' : 'Copy Direct Link'}
        </button>
      </div>

      {/* Main Event Header Card */}
      <div className="overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-xs">
        {/* Color accent header strip using canonical Tailwind v4 linear gradient */}
        <div className={`h-3 bg-linear-to-r ${event.themeGradient}`}></div>

        <div className="p-6 sm:p-8 space-y-6">
          {/* Category Tag & Organizer line */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold border ${event.badgeColor}`}>
                {event.category}
              </span>
              {event.status === 'cancelled' && (
                <span className="inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-extrabold uppercase tracking-wider bg-rose-100 text-rose-800 border border-rose-300">
                  Event Cancelled
                </span>
              )}
            </div>

            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 leading-tight">
              {event.title}
            </h1>

            <div className="flex flex-wrap items-center gap-2 text-sm text-slate-600">
              <span className="font-semibold text-slate-800">{event.organizer}</span>
              <span className="text-slate-300">•</span>
              <span className="text-xs text-slate-500">{event.organizerSubtitle}</span>
            </div>

            {/* Prominent Cancellation Notice Banner */}
            {event.status === 'cancelled' && (
              <div className="mt-3 rounded-2xl bg-rose-50 border-2 border-rose-200 p-4 sm:p-5 text-rose-900 shadow-xs">
                <div className="flex items-start gap-3">
                  <div className="rounded-xl bg-rose-100 p-2 text-rose-600 shrink-0">
                    <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-rose-900">Official Cancellation Notice</h3>
                    <p className="mt-1 text-xs text-rose-800 leading-relaxed">
                      This event has been officially cancelled. All scheduled activities, sessions, and participant registrations are discontinued.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Quick Info Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-4 border-t border-slate-100">
            {/* Date */}
            <div className="flex items-start gap-3 rounded-2xl bg-slate-50 p-3.5 border border-slate-100">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-100 text-indigo-700">
                <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
              <div className="min-w-0">
                <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
                  Date
                </span>
                <span className="text-xs sm:text-sm font-bold text-slate-800 line-clamp-2">
                  {event.date}
                </span>
              </div>
            </div>

            {/* Time */}
            <div className="flex items-start gap-3 rounded-2xl bg-slate-50 p-3.5 border border-slate-100">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
                <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div className="min-w-0">
                <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
                  Time
                </span>
                <span className="text-xs sm:text-sm font-bold text-slate-800 line-clamp-2">
                  {event.time}
                </span>
              </div>
            </div>

            {/* Location */}
            <div className="flex items-start gap-3 rounded-2xl bg-slate-50 p-3.5 border border-slate-100">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-100 text-rose-700">
                <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </div>
              <div className="min-w-0">
                <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
                  Location
                </span>
                <span className="text-xs sm:text-sm font-bold text-slate-800 line-clamp-2">
                  {event.location}
                </span>
              </div>
            </div>

            {/* Capacity */}
            <div className="flex items-start gap-3 rounded-2xl bg-slate-50 p-3.5 border border-slate-100">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              </div>
              <div className="min-w-0">
                <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
                  Capacity
                </span>
                <span className="text-xs sm:text-sm font-bold text-slate-800 line-clamp-2">
                  {event.capacity}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Two Column Layout for Details & Registration */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Left Column: Description, Highlights, Coordinator */}
        <div className="lg:col-span-2 space-y-6">
          {/* About Event */}
          <section className="rounded-3xl border border-slate-200/90 bg-white p-6 sm:p-7 shadow-xs space-y-4">
            <h2 className="text-lg font-bold text-slate-900 border-b border-slate-100 pb-3">
              About This Event
            </h2>
            <div className="prose prose-slate max-w-none text-sm text-slate-600 leading-relaxed space-y-3">
              <p>{event.description}</p>
            </div>
          </section>

          {/* Highlights */}
          {event.highlights && event.highlights.length > 0 && (
            <section className="rounded-3xl border border-slate-200/90 bg-white p-6 sm:p-7 shadow-xs space-y-4">
              <h2 className="text-lg font-bold text-slate-900 border-b border-slate-100 pb-3">
                Key Agenda & Highlights
              </h2>
              <ul className="grid grid-cols-1 gap-2.5 text-sm text-slate-600">
                {event.highlights.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span className="mt-1 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                      <svg className="h-2.5 w-2.5" fill="currentColor" viewBox="0 0 12 12">
                        <path d="M3.707 5.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4a1 1 0 00-1.414-1.414L5 6.586 3.707 5.293z" />
                      </svg>
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Prerequisites & Eligibility */}
          <section className="rounded-3xl border border-slate-200/90 bg-white p-6 sm:p-7 shadow-xs space-y-4">
            <h2 className="text-lg font-bold text-slate-900 border-b border-slate-100 pb-3">
              Eligibility & Guidelines
            </h2>
            <div className="space-y-3 text-sm text-slate-600">
              <div>
                <strong className="text-slate-800 block text-xs uppercase tracking-wider mb-1">
                  Participant Eligibility:
                </strong>
                <p>{event.eligibility}</p>
              </div>
              <div>
                <strong className="text-slate-800 block text-xs uppercase tracking-wider mb-1">
                  Prerequisites / What to Bring:
                </strong>
                <p>{event.prerequisites}</p>
              </div>
            </div>
          </section>

          {/* Organizing Committee */}
          <section className="rounded-3xl border border-slate-200/90 bg-white p-6 sm:p-7 shadow-xs space-y-4">
            <h2 className="text-lg font-bold text-slate-900 border-b border-slate-100 pb-3">
              Coordinators & Point of Contact
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-slate-600">
              <div className="rounded-2xl bg-slate-50 p-3.5 border border-slate-100">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 block mb-1">
                  Faculty Coordinator
                </span>
                <p className="font-semibold text-slate-800 text-sm">
                  {event.facultyCoordinator}
                </p>
              </div>
              <div className="rounded-2xl bg-slate-50 p-3.5 border border-slate-100">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 block mb-1">
                  Student Lead / Secretary
                </span>
                <p className="font-semibold text-slate-800 text-sm">
                  {event.studentLead}
                </p>
              </div>
            </div>
          </section>
        </div>

        {/* Right Column: Registration Card */}
        <aside className="space-y-6">
          <div className="rounded-3xl border border-indigo-100 bg-white p-6 shadow-md shadow-indigo-500/5 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900">
                Event Registration
              </h2>
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">
                {event.status === 'cancelled'
                  ? 'Closed'
                  : event.registrationUrl
                  ? 'External Link'
                  : 'Not Active'}
              </span>
            </div>

            {/* Registration State Handler */}
            {event.status === 'cancelled' ? (
              <div className="rounded-2xl border border-rose-200 bg-rose-50/70 p-5 space-y-2.5 text-center">
                <div className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-rose-100 text-rose-600 mb-0.5">
                  <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </div>
                <h3 className="text-sm font-bold text-rose-900">
                  Registration Closed
                </h3>
                <p className="text-xs text-rose-800 leading-relaxed">
                  This event has been officially cancelled. Registrations, sign-ups, and ticketing are no longer available.
                </p>
              </div>
            ) : demo ? (
              <p className="rounded-xl bg-indigo-50 p-4 text-sm font-medium text-indigo-800">
                This fictional event is part of the student demo. Registration is disabled.
              </p>
            ) : event.registrationUrl ? (
              <div className="space-y-4">
                <p className="text-xs text-slate-600 leading-relaxed">
                  Registration for this event is conducted through an external form or organizer portal.
                  Click below to open the external registration page.
                </p>

                <a
                  href={event.registrationUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex w-full items-center justify-center gap-2 rounded-2xl bg-indigo-600 px-4 py-3.5 text-xs sm:text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 transition-all active:scale-[0.99]"
                >
                  <span>{event.registrationLabel || 'Register on Organizer Portal'}</span>
                  <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                  </svg>
                </a>

                <p className="text-[11px] text-slate-400 text-center">
                  ↗ Opens in a new browser tab.
                </p>
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-amber-300 bg-amber-50/70 p-4 space-y-2 text-center">
                <div className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-amber-100 text-amber-600 mb-1">
                  <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <h3 className="text-sm font-bold text-amber-900">
                  Registration link coming soon.
                </h3>
                <p className="text-xs text-amber-800 leading-relaxed">
                  The organizers have not published the official sign-up form yet. Please check back
                  closer to the event date or contact the student lead.
                </p>
              </div>
            )}

            {/* Venue & Scheduling Summary */}
            <div className="border-t border-slate-100 pt-4 space-y-2.5 text-xs text-slate-600">
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Venue Type:</span>
                <span className="font-semibold text-slate-800">{event.venueType}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Campus Status:</span>
                {event.status === 'cancelled' ? (
                  <span className="font-semibold text-rose-600">Event Cancelled</span>
                ) : (
                  <span className="font-semibold text-emerald-600">Scheduled on Campus</span>
                )}
              </div>
            </div>
          </div>

          {/* Quick Back Action */}
          <div className="text-center">
            <button
              onClick={onBack}
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 py-1 transition-colors cursor-pointer"
            >
              ← Back to Upcoming Events
            </button>
          </div>
        </aside>
      </div>
    </div>
  )
}
