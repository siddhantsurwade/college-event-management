import React from 'react'

export function EventCard({ event, onSelect }) {
  return (
    <article
      onClick={() => onSelect(event.id)}
      className="group relative flex flex-col rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs hover:shadow-xl hover:border-indigo-300 transition-all duration-200 cursor-pointer text-left"
    >
      {/* Category Tag & Registration Status */}
      <div className="flex items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-1.5 flex-wrap">
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold border ${event.badgeColor}`}
          >
            {event.category}
          </span>
          {event.status === 'cancelled' && (
            <span className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider bg-rose-100 text-rose-800 border border-rose-300">
              Cancelled
            </span>
          )}
        </div>

        {event.status === 'cancelled' ? (
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-rose-700 bg-rose-50 px-2 py-0.5 rounded-full border border-rose-200">
            Registration Closed
          </span>
        ) : event.registrationUrl ? (
          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-full border border-indigo-200/70">
            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
            </svg>
            Link Ready
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">
            Registration: Coming Soon
          </span>
        )}
      </div>

      {/* Prominent Cancellation Notice Banner on Card */}
      {event.status === 'cancelled' && (
        <div className="mb-2.5 rounded-xl bg-rose-50 border border-rose-200 p-2 text-[11px] text-rose-800 font-semibold flex items-center gap-1.5">
          <svg className="w-3.5 h-3.5 text-rose-600 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
          <span>Notice: This event is marked as cancelled.</span>
        </div>
      )}

      {/* Title */}
      <h3 className="text-lg font-bold text-slate-900 group-hover:text-indigo-600 transition-colors line-clamp-2 mb-2 leading-snug">
        {event.title}
      </h3>

      {/* Organizer */}
      <div className="flex items-center gap-1.5 text-xs font-medium text-slate-600 mb-3.5">
        <svg className="w-3.5 h-3.5 text-slate-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
        </svg>
        <span className="truncate">{event.organizer}</span>
      </div>

      {/* Date & Time */}
      <div className="space-y-1.5 mb-4 text-xs text-slate-600">
        <div className="flex items-center gap-2">
          <svg className="w-4 h-4 text-indigo-500 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          <span className="font-semibold text-slate-800">{event.date}</span>
        </div>
        <div className="flex items-center gap-2 pl-6 text-slate-500">
          <span>{event.time}</span>
        </div>

        {/* Location */}
        <div className="flex items-start gap-2 pt-1">
          <svg className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
          <span className="line-clamp-1 text-slate-700">{event.location}</span>
        </div>
      </div>

      {/* Description Preview */}
      <p className="text-xs text-slate-500 line-clamp-2 mb-5 leading-relaxed">
        {event.shortDescription}
      </p>

      {/* Card Action Footer */}
      <div className="mt-auto pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
        <span className="text-[11px] text-slate-400 font-medium">
          {event.venueType}
        </span>
        <span className="inline-flex items-center gap-1 font-semibold text-indigo-600 group-hover:text-indigo-700 group-hover:translate-x-0.5 transition-all">
          View Details
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
          </svg>
        </span>
      </div>
    </article>
  )
}
