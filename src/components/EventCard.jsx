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
          {/* Deep indigo background with Lilac & Cobalt graphic elements */}
          <rect width="400" height="160" fill="#1E1B4B" />
          <defs>
            <linearGradient id="workshopGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#3155FF" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#C8B5FF" stopOpacity="0.4" />
            </linearGradient>
          </defs>
          <rect x="-30" y="-20" width="220" height="200" rx="40" fill="url(#workshopGrad)" transform="rotate(-12)" />
          <circle cx="330" cy="80" r="75" fill="#C8B5FF" opacity="0.25" />
          <circle cx="330" cy="80" r="50" stroke="#C8B5FF" strokeWidth="2" strokeDasharray="6 6" />
          <path d="M20 130 L100 50 L140 90 L260 -30" stroke="#3155FF" strokeWidth="3" fill="none" opacity="0.6" />
          {/* Terminal / Code brackets motif */}
          <rect x="250" y="35" width="115" height="90" rx="10" fill="#0F172A" stroke="#38BDF8" strokeWidth="1.5" />
          <circle cx="268" cy="52" r="3.5" fill="#FF6B4A" />
          <circle cx="280" cy="52" r="3.5" fill="#FACC15" />
          <circle cx="292" cy="52" r="3.5" fill="#4ADE80" />
          <text x="268" y="80" fill="#C8B5FF" fontSize="13" fontFamily="monospace" fontWeight="bold">&lt;code/&gt;</text>
          <text x="268" y="102" fill="#38BDF8" fontSize="11" fontFamily="monospace">learn.dev()</text>
        </svg>
      )
    case 'Sports':
      return (
        <svg className="w-full h-full object-cover" viewBox="0 0 400 160" preserveAspectRatio="none" fill="none">
          {/* Energetic Coral & deep navy stadium backdrop */}
          <rect width="400" height="160" fill="#1E293B" />
          <defs>
            <linearGradient id="sportsGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FF6B4A" />
              <stop offset="100%" stopColor="#EA580C" />
            </linearGradient>
          </defs>
          <circle cx="340" cy="70" r="95" fill="url(#sportsGrad)" />
          <circle cx="340" cy="70" r="65" stroke="#FFFFFF" strokeWidth="2.5" opacity="0.6" strokeDasharray="8 6" />
          <circle cx="340" cy="70" r="35" fill="#1E293B" opacity="0.85" />
          <path d="M-20 150 Q140 30 360 120" stroke="#FF6B4A" strokeWidth="4" fill="none" />
          <path d="M-20 165 Q160 45 380 135" stroke="#FACC15" strokeWidth="2" fill="none" opacity="0.8" />
          <line x1="20" y1="35" x2="180" y2="35" stroke="#64748B" strokeWidth="2" strokeDasharray="10 8" />
          <polygon points="330,55 350,55 340,75" fill="#FFFFFF" />
        </svg>
      )
    case 'NSS Volunteering':
      return (
        <svg className="w-full h-full object-cover" viewBox="0 0 400 160" preserveAspectRatio="none" fill="none">
          {/* Warm botanical and community warmth with Coral & Emerald */}
          <rect width="400" height="160" fill="#064E3B" />
          <defs>
            <linearGradient id="volGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FF6B4A" />
              <stop offset="100%" stopColor="#F97316" />
            </linearGradient>
          </defs>
          <circle cx="320" cy="80" r="85" fill="url(#volGrad)" opacity="0.9" />
          <circle cx="320" cy="80" r="55" stroke="#FEF08A" strokeWidth="2" strokeDasharray="6 4" />
          <path d="M-10 130 C100 40 180 160 320 60" stroke="#34D399" strokeWidth="3" fill="none" />
          <circle cx="320" cy="80" r="28" fill="#064E3B" />
          <path d="M312 80 C312 74 320 68 320 74 C320 68 328 74 328 80 C328 86 320 92 320 92 C320 92 312 86 312 80 Z" fill="#FF6B4A" />
          <rect x="25" y="35" width="70" height="30" rx="8" fill="#047857" opacity="0.6" />
        </svg>
      )
    case 'Technical Fest':
      return (
        <svg className="w-full h-full object-cover" viewBox="0 0 400 160" preserveAspectRatio="none" fill="none">
          {/* Electric Violet, Lilac & Cobalt Innovation Prism */}
          <rect width="400" height="160" fill="#3B0764" />
          <defs>
            <linearGradient id="techGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#C8B5FF" />
              <stop offset="100%" stopColor="#3155FF" />
            </linearGradient>
          </defs>
          <polygon points="260,25 365,25 315,135" fill="url(#techGrad)" opacity="0.85" />
          <polygon points="295,15 390,75 330,150" stroke="#C8B5FF" strokeWidth="2" fill="none" opacity="0.6" />
          <circle cx="315" cy="80" r="16" fill="#FFFFFF" />
          <line x1="20" y1="40" x2="220" y2="40" stroke="#7E22CE" strokeWidth="2" />
          <line x1="20" y1="75" x2="180" y2="75" stroke="#A855F7" strokeWidth="2" strokeDasharray="8 6" />
          <line x1="20" y1="110" x2="250" y2="110" stroke="#C8B5FF" strokeWidth="2.5" />
        </svg>
      )
    default:
      return (
        <svg className="w-full h-full object-cover" viewBox="0 0 400 160" preserveAspectRatio="none" fill="none">
          {/* Modernist Bauhaus geometric composition with Cobalt & Coral */}
          <rect width="400" height="160" fill="#0F172A" />
          <circle cx="330" cy="80" r="75" fill="#C8B5FF" opacity="0.8" />
          <rect x="230" y="30" width="85" height="85" rx="16" fill="#FF6B4A" opacity="0.9" />
          <circle cx="300" cy="80" r="25" fill="#3155FF" />
          <line x1="20" y1="45" x2="200" y2="45" stroke="#334155" strokeWidth="2" />
          <line x1="20" y1="80" x2="170" y2="80" stroke="#475569" strokeWidth="2" />
          <line x1="20" y1="115" x2="190" y2="115" stroke="#C8B5FF" strokeWidth="2" strokeDasharray="6 4" />
        </svg>
      )
  }
}

function getCategoryBadgeStyle(category) {
  switch (category) {
    case 'Workshops':
      return 'bg-[#C8B5FF] text-[#151515] border border-[#151515]/15'
    case 'Sports':
      return 'bg-[#FF6B4A] text-white border border-white/20'
    case 'NSS Volunteering':
      return 'bg-[#047857] text-white border border-white/20'
    case 'Technical Fest':
      return 'bg-[#3155FF] text-white border border-white/20'
    default:
      return 'bg-white text-[#151515] border border-[#151515]/15'
  }
}

export function EventCard({ event, onSelect }) {
  const dateBadge = getEventDateBadge(event)
  const posterAsset = event.posterUrl || event.imageUrl || null
  const badgeStyle = getCategoryBadgeStyle(event.category)

  return (
    <article
      onClick={() => onSelect(event.id)}
      className="group relative flex flex-col rounded-2xl border border-[#151515]/10 bg-white shadow-xs hover:shadow-xl hover:border-[#3155FF]/60 transition-all duration-200 cursor-pointer text-left overflow-hidden"
    >
      {/* Top Poster or Distinct Colourful Fallback Graphic */}
      <div className="relative h-38 sm:h-42 w-full overflow-hidden bg-neutral-900 shrink-0">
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
        <div className="absolute inset-0 bg-linear-to-t from-black/70 via-black/10 to-black/30 pointer-events-none" />

        {/* Floating Category Pill */}
        <div className="absolute top-3 left-3 flex items-center gap-1.5 z-10">
          <span className={`inline-flex items-center gap-1 rounded-full px-3 py-0.5 text-[11px] font-black uppercase tracking-wider shadow-xs ${badgeStyle}`}>
            {event.category}
          </span>
        </div>

        {/* Floating Date Badge */}
        <div className="absolute top-3 right-3 z-10 flex flex-col items-center justify-center rounded-xl bg-white/95 backdrop-blur-xs border border-[#151515]/10 px-2.5 py-1 text-center shadow-xs min-w-[42px] leading-none">
          <span className="text-[10px] font-black uppercase tracking-wider text-[#151515]/60">
            {dateBadge.month}
          </span>
          <span className="text-base font-black text-[#151515] mt-0.5">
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
            <span className="inline-flex items-center gap-1 rounded-md px-2.5 py-0.5 text-[10px] font-bold bg-white text-[#151515] border border-[#151515]/15 shadow-xs">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
              Link Ready
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[10px] font-semibold bg-[#151515]/80 text-white border border-white/20 backdrop-blur-xs">
              Registration Soon
            </span>
          )}
        </div>
      </div>

      {/* Simplified Card Interior: Direct typography without excessive nested boxes */}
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

        {/* Title: Readable Normal Case, Heavy Sans-Serif */}
        <h3 className="text-base sm:text-lg font-bold text-[#151515] group-hover:text-[#3155FF] transition-colors line-clamp-2 mb-1.5 leading-snug">
          {event.title}
        </h3>

        {/* Hosting Group / Club */}
        <div className="flex items-center gap-1.5 text-xs font-semibold text-[#151515]/70 mb-3">
          <svg className="w-3.5 h-3.5 text-[#151515]/40 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
          </svg>
          <span className="truncate">{event.organizer}</span>
        </div>

        {/* Schedule & Venue (Clean, unboxed layout) */}
        <div className="space-y-1 mb-3 text-xs text-[#151515]">
          <div className="flex items-center gap-1.5 flex-wrap">
            <svg className="w-3.5 h-3.5 text-[#3155FF] shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <span className="font-bold text-[#151515]">{event.date}</span>
            <span className="text-[#151515]/30 hidden sm:inline">•</span>
            <span className="text-[#151515]/65 font-medium">{event.time}</span>
          </div>

          <div className="flex items-start gap-1.5 pt-0.5">
            <svg className="w-3.5 h-3.5 text-[#FF6B4A] shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            <span className="line-clamp-1 text-[#151515]/80 font-medium">{event.location}</span>
          </div>
        </div>

        {/* Description Preview */}
        <p className="text-xs text-[#151515]/65 line-clamp-2 mb-4 leading-relaxed">
          {event.shortDescription}
        </p>

        {/* Card Action Footer */}
        <div className="mt-auto pt-3 border-t border-[#151515]/10 flex items-center justify-between text-xs">
          <span className="text-[11px] font-semibold text-[#151515]/60 bg-[#FFF8EF] px-2 py-0.5 rounded-md border border-[#151515]/10 truncate max-w-[140px]">
            {event.venueType}
          </span>
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-[#3155FF] group-hover:bg-[#2044E8] text-white text-xs font-bold rounded-lg shadow-xs transition-colors">
            <span>View Details</span>
            <svg className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" d="M9 5l7 7-7 7" />
            </svg>
          </span>
        </div>
      </div>
    </article>
  )
}
