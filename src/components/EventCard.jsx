import React from 'react'
import { EventMediaCover } from './EventMediaCover'

function getEventDateBadge(event) {
  try {
    const raw = event.isoDate || event.startsAt
    if (raw) {
      const d = new Date(raw)
      if (!isNaN(d.getTime())) {
        return {
          month: d.toLocaleDateString('en-US', { month: 'short', timeZone: 'Asia/Kolkata' }).toUpperCase(),
          day: d.toLocaleDateString('en-US', { day: 'numeric', timeZone: 'Asia/Kolkata' }),
        }
      }
    }
  } catch {
    // ignore
  }

  if (typeof event.date === 'string') {
    const parts = event.date.match(/([0-9]{1,2})\s+([A-Za-z]+)|([A-Za-z]+)\s+([0-9]{1,2})/)
    if (parts) {
      const day = parts[1] || parts[4]
      const month = (parts[2] || parts[3] || '').substring(0, 3).toUpperCase()
      return { month: month || 'EVENT', day: day || '•' }
    }
  }

  return { month: 'CAMPUS', day: '•' }
}

function getCategoryBadgeStyle(category) {
  switch (category) {
    case 'Workshops':
      return 'bg-[#EAF0FF] text-[#315BFF] border border-[#315BFF]/30'
    case 'Sports':
      return 'bg-[#FFF1EE] text-[#FF6B4A] border border-[#FF6B4A]/30'
    case 'NSS Volunteering':
      return 'bg-[#ECFDF5] text-[#059669] border border-[#A7F3D0]'
    case 'Technical Fest':
      return 'bg-[#F5F3FF] text-[#7C3AED] border border-[#7C3AED]/30'
    default:
      return 'bg-white text-[#17181D] border border-[#E8E1D8]'
  }
}

export function EventCard({ event, onSelect, demo = false }) {
  const dateBadge = getEventDateBadge(event)
  const posterAsset = event.posterUrl || event.imageUrl || null
  const badgeStyle = getCategoryBadgeStyle(event.category)
  const isCancelled = event.status === 'cancelled'

  return (
    <article
      className="group relative flex flex-col rounded-2xl border border-[#E8E1D8] bg-white shadow-2xs hover:shadow-lg hover:border-[#315BFF]/50 transition-all duration-200 cursor-pointer text-left overflow-hidden"
    >
      {/* Top Media Cover (Supports Authentic Posters or Lightweight Category Fallbacks) */}
      <div className="relative">
        <EventMediaCover
          posterUrl={posterAsset}
          category={event.category}
          title={event.title}
          className="h-40 sm:h-44 w-full"
        />

        {/* Floating Category Pill */}
        <div className="absolute top-3 left-3 z-10 flex items-center gap-1.5">
          <span className={`inline-flex items-center gap-1 rounded-full px-3 py-0.5 text-[11px] font-black uppercase tracking-wider shadow-2xs ${badgeStyle}`}>
            {event.category}
          </span>
        </div>

        {/* Floating Date Badge */}
        <div className="absolute top-3 right-3 z-10 flex flex-col items-center justify-center rounded-xl bg-white/95 border border-[#E8E1D8] px-2.5 py-1 text-center shadow-2xs min-w-[44px] leading-none">
          <span className="text-[10px] font-black uppercase tracking-wider text-[#666A75]">
            {dateBadge.month}
          </span>
          <span className="text-base font-black text-[#17181D] mt-0.5">
            {dateBadge.day}
          </span>
        </div>

        {/* Real Status Badge (Bottom-Left of Media) */}
        <div className="absolute bottom-3 left-3 z-10 flex items-center gap-2">
          {isCancelled ? (
            <span className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[10px] font-bold bg-[#FEF2F2] text-[#991B1B] border border-[#FECACA] shadow-2xs">
              <span className="w-1.5 h-1.5 rounded-full bg-[#DC2626]"></span>
              Cancelled
            </span>
          ) : event.registrationUrl ? (
            <span className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[10px] font-bold bg-[#ECFDF5] text-[#065F46] border border-[#A7F3D0] shadow-2xs">
              <span className="w-1.5 h-1.5 rounded-full bg-[#059669]"></span>
              Link Ready
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[10px] font-semibold bg-white/95 text-[#666A75] border border-[#E8E1D8] shadow-2xs">
              {demo ? 'Sample event' : 'Registration Soon'}
            </span>
          )}
        </div>
      </div>

      {/* Card Interior: Clean, readable typography with generous hierarchy */}
      <div className="flex flex-col flex-1 p-4 sm:p-5">
        {/* Cancellation Notice Banner */}
        {isCancelled && (
          <div className="mb-3 rounded-xl bg-[#FEF2F2] border border-[#FECACA] p-2.5 text-xs text-[#991B1B] font-semibold flex items-center gap-2">
            <svg className="w-4 h-4 text-[#DC2626] shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            <span>Notice: This event has been marked as cancelled.</span>
          </div>
        )}

        {/* Title: Normal-Case, Readable Heavy Heading */}
        <h3 className="text-base sm:text-lg font-bold text-[#17181D] group-hover:text-[#315BFF] transition-colors line-clamp-2 mb-1.5 leading-snug">
          {event.title}
        </h3>

        {/* Hosting Group / Club */}
        <div className="flex items-center gap-1.5 text-xs font-semibold text-[#666A75] mb-3">
          <svg className="w-3.5 h-3.5 text-[#315BFF] shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
          </svg>
          <span className="truncate">{event.organizer}</span>
        </div>

        {/* Schedule & Venue */}
        <div className="space-y-1.5 mb-3 text-xs text-[#383943]">
          <div className="flex items-center gap-1.5 flex-wrap">
            <svg className="w-3.5 h-3.5 text-[#315BFF] shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <span className="font-bold text-[#17181D]">{event.date}</span>
            {event.time && (
              <>
                <span className="text-[#666A75]/40 hidden sm:inline">•</span>
                <span className="text-[#666A75] font-medium">{event.time}</span>
              </>
            )}
          </div>

          <div className="flex items-start gap-1.5 pt-0.5">
            <svg className="w-3.5 h-3.5 text-[#FF6B4A] shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            <span className="line-clamp-1 text-[#383943] font-medium">{event.location}</span>
          </div>
        </div>

        {/* Description Preview */}
        {event.shortDescription && (
          <p className="text-xs text-[#666A75] line-clamp-2 mb-4 leading-relaxed">
            {event.shortDescription}
          </p>
        )}

        {/* Card Action Footer */}
        <div className="mt-auto pt-3 border-t border-[#E8E1D8] flex items-center justify-between text-xs">
          <span className="text-[11px] font-semibold text-[#666A75] bg-[#FFF8F0] px-2.5 py-1 rounded-md border border-[#E8E1D8] truncate max-w-[140px]">
            {event.venueType || 'Campus Venue'}
          </span>
          <button
            type="button"
            onClick={() => onSelect(event.id)}
            aria-label={'View details for ' + event.title}
            className="after:absolute after:inset-0 cursor-pointer focus-visible:ring-2 focus-visible:ring-offset-2 inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-[#315BFF] group-hover:bg-[#2446D8] text-white text-xs font-bold rounded-xl shadow-xs transition-colors">
            <span>View Details</span>
            <svg className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>
      </div>
    </article>
  )
}
