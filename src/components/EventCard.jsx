import React from 'react'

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

function FallbackGraphic({ category }) {
  switch (category) {
    case 'Workshops':
      return (
        <svg className="w-full h-full object-cover" viewBox="0 0 400 160" preserveAspectRatio="none" fill="none">
          <rect width="400" height="160" fill="#121214" />
          <path d="M-20 180 L140 -20 M60 180 L220 -20 M140 180 L300 -20 M220 180 L380 -20 M300 180 L460 -20" stroke="#27272A" strokeWidth="1.5" />
          <rect x="250" y="30" width="110" height="90" rx="8" fill="#18181B" stroke="#3F3F46" strokeWidth="1.5" />
          <circle cx="270" cy="50" r="5" fill="#FFE600" />
          <line x1="285" y1="50" x2="335" y2="50" stroke="#71717A" strokeWidth="2" strokeLinecap="round" />
          <line x1="270" y1="72" x2="340" y2="72" stroke="#A1A1AA" strokeWidth="2" strokeLinecap="round" />
          <line x1="270" y1="92" x2="315" y2="92" stroke="#FFE600" strokeWidth="2" strokeLinecap="round" />
          <rect x="20" y="90" width="70" height="40" rx="4" fill="#FFE600" opacity="0.12" />
        </svg>
      )
    case 'Sports':
      return (
        <svg className="w-full h-full object-cover" viewBox="0 0 400 160" preserveAspectRatio="none" fill="none">
          <rect width="400" height="160" fill="#0C131F" />
          <circle cx="340" cy="80" r="90" stroke="#1E293B" strokeWidth="2" />
          <circle cx="340" cy="80" r="60" stroke="#334155" strokeWidth="2" strokeDasharray="4 4" />
          <circle cx="340" cy="80" r="30" fill="#FFE600" opacity="0.9" />
          <path d="M0 120 Q120 40 280 110" stroke="#FFE600" strokeWidth="3" opacity="0.8" fill="none" />
          <path d="M0 135 Q140 55 300 125" stroke="#38BDF8" strokeWidth="1.5" opacity="0.5" fill="none" />
          <line x1="20" y1="30" x2="160" y2="30" stroke="#334155" strokeWidth="2" strokeDasharray="8 6" />
        </svg>
      )
    case 'NSS Volunteering':
      return (
        <svg className="w-full h-full object-cover" viewBox="0 0 400 160" preserveAspectRatio="none" fill="none">
          <rect width="400" height="160" fill="#1C1412" />
          <circle cx="310" cy="70" r="65" fill="#451A03" opacity="0.6" />
          <circle cx="310" cy="70" r="45" fill="#78350F" opacity="0.5" />
          <circle cx="310" cy="70" r="22" fill="#FFE600" />
          <path d="M0 160 L180 30 L220 70 L340 -20" stroke="#FB923C" strokeWidth="2" opacity="0.4" fill="none" />
          <rect x="30" y="40" width="80" height="80" rx="16" stroke="#451A03" strokeWidth="2" strokeDasharray="6 6" />
        </svg>
      )
    case 'Technical Fest':
      return (
        <svg className="w-full h-full object-cover" viewBox="0 0 400 160" preserveAspectRatio="none" fill="none">
          <rect width="400" height="160" fill="#140F24" />
          <polygon points="260,30 360,30 310,130" stroke="#FFE600" strokeWidth="2" fill="#2E1065" opacity="0.7" />
          <polygon points="300,10 390,70 330,150" stroke="#A855F7" strokeWidth="1.5" fill="none" opacity="0.5" />
          <line x1="20" y1="40" x2="220" y2="40" stroke="#3B0764" strokeWidth="2" />
          <line x1="20" y1="70" x2="180" y2="70" stroke="#581C87" strokeWidth="2" />
          <line x1="20" y1="100" x2="240" y2="100" stroke="#FFE600" strokeWidth="2" opacity="0.8" />
        </svg>
      )
    default:
      return (
        <svg className="w-full h-full object-cover" viewBox="0 0 400 160" preserveAspectRatio="none" fill="none">
          <rect width="400" height="160" fill="#18181B" />
          <line x1="0" y1="0" x2="400" y2="160" stroke="#27272A" strokeWidth="2" />
          <line x1="0" y1="80" x2="400" y2="240" stroke="#27272A" strokeWidth="2" />
          <line x1="0" y1="-80" x2="400" y2="80" stroke="#27272A" strokeWidth="2" />
          <circle cx="320" cy="80" r="45" fill="#FFE600" opacity="0.85" />
          <circle cx="280" cy="80" r="25" fill="#09090B" opacity="0.75" />
          <rect x="30" y="30" width="90" height="24" rx="4" fill="#27272A" />
        </svg>
      )
  }
}

export function EventCard({ event, onSelect }) {
  const dateBadge = getEventDateBadge(event)
  const posterAsset = event.posterUrl || event.imageUrl || null

  return (
    <article
      onClick={() => onSelect(event.id)}
      className="group relative flex flex-col rounded-xl sm:rounded-2xl border border-neutral-200/90 bg-white shadow-xs hover:shadow-xl hover:border-neutral-900 transition-all duration-200 cursor-pointer text-left overflow-hidden"
    >
      {/* Top Poster or Designed Fallback Media Header */}
      <div className="relative h-36 sm:h-40 w-full overflow-hidden bg-neutral-900 shrink-0">
        {posterAsset ? (
          <img
            src={posterAsset}
            alt={event.title}
            className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="h-full w-full group-hover:scale-105 transition-transform duration-300">
            <FallbackGraphic category={event.category} />
          </div>
        )}

        {/* Overlay gradient for legibility */}
        <div className="absolute inset-0 bg-linear-to-t from-black/80 via-black/20 to-black/40 pointer-events-none" />

        {/* Floating Category Pill (Bright Yellow Accent) */}
        <div className="absolute top-3 left-3 flex items-center gap-1.5 z-10">
          <span className="inline-flex items-center gap-1 rounded-md px-2.5 py-0.5 text-[11px] font-black uppercase tracking-wider bg-[#FFE600] text-black border border-black/20 shadow-xs">
            {event.category}
          </span>
        </div>

        {/* Floating Date Badge */}
        <div className="absolute top-3 right-3 z-10 flex flex-col items-center justify-center rounded-lg bg-white/95 backdrop-blur-xs border border-black/10 px-2.5 py-1 text-center shadow-xs min-w-[42px] leading-none">
          <span className="text-[10px] font-black uppercase tracking-wider text-neutral-500">
            {dateBadge.month}
          </span>
          <span className="text-base font-black text-neutral-950 mt-0.5">
            {dateBadge.day}
          </span>
        </div>

        {/* Real Status Badge (Bottom-Left of Media) */}
        <div className="absolute bottom-3 left-3 z-10 flex items-center gap-2">
          {event.status === 'cancelled' ? (
            <span className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[10px] font-black uppercase tracking-wider bg-rose-600 text-white shadow-xs">
              <span className="w-1.5 h-1.5 rounded-full bg-white"></span>
              Cancelled
            </span>
          ) : event.registrationUrl ? (
            <span className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[10px] font-bold bg-white text-neutral-950 border border-neutral-300 shadow-xs">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
              Registration Open
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[10px] font-semibold bg-neutral-900/80 text-neutral-200 border border-white/20 backdrop-blur-xs">
              Registration Soon
            </span>
          )}
        </div>
      </div>

      {/* Card Body Content */}
      <div className="flex flex-col flex-1 p-4 sm:p-5">
        {/* Prominent Cancellation Notice Banner on Card */}
        {event.status === 'cancelled' && (
          <div className="mb-3 rounded-lg bg-rose-50 border border-rose-200 p-2 text-xs text-rose-800 font-bold flex items-center gap-1.5">
            <svg className="w-4 h-4 text-rose-600 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            <span>Notice: This event is marked as cancelled.</span>
          </div>
        )}

        {/* Title (Readable Normal Case, Heavy Sans-Serif) */}
        <h3 className="text-base sm:text-lg font-black text-neutral-950 group-hover:text-black transition-colors line-clamp-2 mb-2 leading-snug">
          {event.title}
        </h3>

        {/* Hosting Group / Organizer */}
        <div className="flex items-center gap-1.5 text-xs font-semibold text-neutral-600 mb-3">
          <svg className="w-3.5 h-3.5 text-neutral-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
          </svg>
          <span className="truncate">{event.organizer}</span>
        </div>

        {/* Date, Time & Venue Details */}
        <div className="space-y-1.5 mb-3.5 text-xs text-neutral-700 bg-neutral-50/80 p-2.5 rounded-lg border border-neutral-200/60">
          <div className="flex items-center gap-2">
            <svg className="w-3.5 h-3.5 text-neutral-500 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <span className="font-bold text-neutral-900">{event.date}</span>
          </div>
          <div className="pl-5 text-[11px] text-neutral-500 font-medium -mt-0.5">
            {event.time}
          </div>

          <div className="flex items-start gap-2 pt-1 border-t border-neutral-200/50">
            <svg className="w-3.5 h-3.5 text-neutral-500 shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            <span className="line-clamp-1 text-neutral-800 font-medium">{event.location}</span>
          </div>
        </div>

        {/* Description Preview */}
        <p className="text-xs text-neutral-600 line-clamp-2 mb-4 leading-relaxed">
          {event.shortDescription}
        </p>

        {/* Card Action Footer */}
        <div className="mt-auto pt-3 border-t border-neutral-100 flex items-center justify-between text-xs">
          <span className="text-[11px] text-neutral-500 font-semibold bg-neutral-100 px-2 py-0.5 rounded-md border border-neutral-200/60 truncate max-w-[140px]">
            {event.venueType}
          </span>
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#FFE600] group-hover:bg-[#F2DC00] text-black text-xs font-black rounded-lg border border-black/15 shadow-2xs group-hover:shadow-xs group-hover:translate-x-0.5 transition-all">
            <span>View Details</span>
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 5l7 7-7 7" />
            </svg>
          </span>
        </div>
      </div>
    </article>
  )
}
