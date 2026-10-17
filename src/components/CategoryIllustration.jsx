import React from 'react'

/**
 * Lightweight, vector-based category illustrations designed for the
 * Electric Campus visual system.
 * 
 * Replaces heavy, pitch-black banners with colourful, distinct, editorial
 * compositions for Workshops, Sports, Volunteering, and Technical Fest.
 */

export function WorkshopIllustration({ className = 'w-full h-full' }) {
  return (
    <svg
      className={`${className} object-cover`}
      viewBox="0 0 400 180"
      preserveAspectRatio="xMidYMid slice"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Workshop and hands-on lab illustration"
    >
      {/* Soft Blue Canvas with Blueprint Grid */}
      <rect width="400" height="180" fill="#EAF0FF" />
      <defs>
        <pattern id="workshopGrid" width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#315BFF" strokeWidth="0.5" strokeOpacity="0.12" />
        </pattern>
        <linearGradient id="workshopCardGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#315BFF" />
          <stop offset="100%" stopColor="#2446D8" />
        </linearGradient>
      </defs>
      <rect width="400" height="180" fill="url(#workshopGrid)" />

      {/* Dynamic angled geometric accent block */}
      <rect x="230" y="-30" width="220" height="240" rx="36" fill="#315BFF" fillOpacity="0.08" transform="rotate(12 230 -30)" />

      {/* Floating terminal / lab workbench card */}
      <rect x="220" y="24" width="155" height="132" rx="14" fill="#FFFFFF" stroke="#E8E1D8" strokeWidth="1.5" />
      {/* Terminal Title Bar */}
      <rect x="220" y="24" width="155" height="28" rx="14" fill="#F8FAFC" />
      <circle cx="236" cy="38" r="3.5" fill="#FF6B4A" />
      <circle cx="248" cy="38" r="3.5" fill="#FBBF24" />
      <circle cx="260" cy="38" r="3.5" fill="#10B981" />
      <text x="280" y="42" fill="#666A75" fontSize="10" fontFamily="monospace" fontWeight="600">lab_terminal</text>

      {/* Terminal Code lines */}
      <rect x="234" y="64" width="70" height="7" rx="3.5" fill="#315BFF" fillOpacity="0.2" />
      <rect x="234" y="78" width="115" height="6" rx="3" fill="#383943" fillOpacity="0.15" />
      <rect x="234" y="90" width="95" height="6" rx="3" fill="#383943" fillOpacity="0.15" />
      <rect x="234" y="104" width="55" height="6" rx="3" fill="#FF6B4A" fillOpacity="0.35" />

      {/* Interactive Code Chip */}
      <rect x="234" y="122" width="75" height="20" rx="6" fill="#315BFF" />
      <text x="244" y="136" fill="#FFFFFF" fontSize="10" fontFamily="monospace" fontWeight="bold">&gt; run()</text>

      {/* Left side focal badge & gear/circuit elements */}
      <circle cx="70" cy="88" r="46" fill="url(#workshopCardGrad)" />
      {/* Code bracket symbol inside circle */}
      <path
        d="M 64 74 L 52 88 L 64 102 M 76 74 L 88 88 L 76 102"
        stroke="#FFFFFF"
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Accent Tangerine pulse dot */}
      <circle cx="128" cy="46" r="14" fill="#FF6B4A" />
      <path d="M 124 46 L 132 46 M 128 42 L 128 50" stroke="#17181D" strokeWidth="2.5" strokeLinecap="round" />

      {/* Connecting telemetry line */}
      <path d="M 116 88 L 180 88 C 195 88 200 60 215 60" stroke="#315BFF" strokeWidth="2" strokeDasharray="5 4" fill="none" />
      <circle cx="180" cy="88" r="4" fill="#315BFF" />

      {/* Editorial category tag stamp */}
      <g transform="translate(24, 26)">
        <rect width="90" height="22" rx="6" fill="#FFFFFF" stroke="#E8E1D8" strokeWidth="1" />
        <text x="10" y="15" fill="#315BFF" fontSize="10" fontFamily="sans-serif" fontWeight="800" letterSpacing="0.08em">WORKSHOP</text>
      </g>
    </svg>
  )
}

export function SportsIllustration({ className = 'w-full h-full' }) {
  return (
    <svg
      className={`${className} object-cover`}
      viewBox="0 0 400 180"
      preserveAspectRatio="xMidYMid slice"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Sports and athletic tournament illustration"
    >
      {/* Energetic Warm Peach Backdrop */}
      <rect width="400" height="180" fill="#FFF1EE" />

      {/* Dynamic court and track arcs */}
      <path d="M -40 180 C 80 40 220 220 440 60" stroke="#FF6B4A" strokeWidth="18" strokeOpacity="0.12" fill="none" />
      <path d="M -20 180 C 100 50 240 230 460 70" stroke="#315BFF" strokeWidth="4" strokeOpacity="0.25" fill="none" />
      <path d="M 0 180 C 120 60 260 240 480 80" stroke="#FF6B4A" strokeWidth="2" strokeDasharray="8 6" fill="none" />

      {/* Left side category stamp */}
      <g transform="translate(24, 26)">
        <rect width="78" height="22" rx="6" fill="#FFFFFF" stroke="#E8E1D8" strokeWidth="1" />
        <text x="10" y="15" fill="#FF6B4A" fontSize="10" fontFamily="sans-serif" fontWeight="800" letterSpacing="0.08em">SPORTS</text>
      </g>

      {/* Right Graphic: Dynamic Athletic Emblem */}
      <circle cx="310" cy="88" r="54" fill="#FF6B4A" />
      <circle cx="310" cy="88" r="44" stroke="#FFFFFF" strokeWidth="3" strokeDasharray="8 5" fill="none" />
      <circle cx="310" cy="88" r="32" fill="#FFFFFF" />

      {/* Stylized Shuttlecock / Athletic Trophy Icon */}
      <path
        d="M 310 70 L 320 86 L 314 86 L 314 98 L 306 98 L 306 86 L 300 86 Z"
        fill="#FF6B4A"
      />
      <circle cx="310" cy="103" r="3.5" fill="#17181D" />

      {/* Court markings card on center-left */}
      <g transform="translate(130, 48)">
        <rect width="110" height="84" rx="12" fill="#FFFFFF" stroke="#E8E1D8" strokeWidth="1.5" />
        {/* Court layout lines */}
        <line x1="16" y1="20" x2="94" y2="20" stroke="#383943" strokeOpacity="0.2" strokeWidth="1.5" />
        <line x1="16" y1="64" x2="94" y2="64" stroke="#383943" strokeOpacity="0.2" strokeWidth="1.5" />
        <line x1="16" y1="20" x2="16" y2="64" stroke="#383943" strokeOpacity="0.2" strokeWidth="1.5" />
        <line x1="94" y1="20" x2="94" y2="64" stroke="#383943" strokeOpacity="0.2" strokeWidth="1.5" />
        <line x1="55" y1="20" x2="55" y2="64" stroke="#FF6B4A" strokeWidth="2" />
        <circle cx="55" cy="42" r="12" stroke="#315BFF" strokeWidth="1.5" fill="none" />
        {/* Match live pill */}
        <rect x="28" y="55" width="54" height="18" rx="5" fill="#17181D" />
        <text x="36" y="67" fill="#FFFFFF" fontSize="8" fontFamily="sans-serif" fontWeight="bold">MATCH</text>
      </g>

      {/* Small energetic stars / motion chevrons */}
      <path d="M 80 110 L 88 116 L 80 122" stroke="#FF6B4A" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M 92 110 L 100 116 L 92 122" stroke="#FF6B4A" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function VolunteeringIllustration({ className = 'w-full h-full' }) {
  return (
    <svg
      className={`${className} object-cover`}
      viewBox="0 0 400 180"
      preserveAspectRatio="xMidYMid slice"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="NSS volunteering and community service illustration"
    >
      {/* Calming Fresh Mint / Emerald Backdrop */}
      <rect width="400" height="180" fill="#ECFDF5" />

      {/* Organic circular warmth zones */}
      <circle cx="340" cy="120" r="110" fill="#059669" fillOpacity="0.08" />
      <circle cx="40" cy="30" r="80" fill="#FF6B4A" fillOpacity="0.08" />

      {/* Category stamp */}
      <g transform="translate(24, 26)">
        <rect width="112" height="22" rx="6" fill="#FFFFFF" stroke="#E8E1D8" strokeWidth="1" />
        <text x="10" y="15" fill="#059669" fontSize="10" fontFamily="sans-serif" fontWeight="800" letterSpacing="0.08em">NSS VOLUNTEER</text>
      </g>

      {/* Center White Card: Community & Health Card */}
      <g transform="translate(130, 32)">
        <rect width="140" height="116" rx="14" fill="#FFFFFF" stroke="#E8E1D8" strokeWidth="1.5" />
        
        {/* Heart / Medical Cross & Sapling Motif */}
        <circle cx="70" cy="52" r="26" fill="#ECFDF5" stroke="#A7F3D0" strokeWidth="2" />
        {/* Sapling Leaf Graphic */}
        <path
          d="M 70 64 C 70 54 82 48 82 40 C 74 40 68 46 68 54 C 68 48 62 44 56 46 C 56 54 64 60 70 64 Z"
          fill="#059669"
        />
        {/* Stem */}
        <path d="M 70 58 L 70 66" stroke="#047857" strokeWidth="2.5" strokeLinecap="round" />

        {/* Impact metric bar */}
        <rect x="24" y="90" width="92" height="14" rx="4" fill="#F3F4F6" />
        <rect x="24" y="90" width="62" height="14" rx="4" fill="#059669" />
        <text x="32" y="100" fill="#FFFFFF" fontSize="8" fontFamily="sans-serif" fontWeight="bold">COMMUNITY</text>
      </g>

      {/* Right Graphic: Warm sun and hand care emblem */}
      <circle cx="320" cy="80" r="42" fill="#059669" />
      <circle cx="320" cy="80" r="32" fill="#FFFFFF" />
      {/* Helping Hands / Heart */}
      <path
        d="M 320 73 C 320 69 315 65 311 65 C 307 65 304 69 304 73 C 304 80 314 86 320 90 C 326 86 336 80 336 73 C 336 69 333 65 329 65 C 325 65 320 69 320 73 Z"
        fill="#FF6B4A"
      />

      {/* Floating gentle leaves */}
      <path d="M 60 110 C 65 95 80 95 80 110 C 80 120 65 120 60 110 Z" fill="#059669" fillOpacity="0.4" />
      <path d="M 85 125 C 90 115 100 115 100 125 C 100 132 90 132 85 125 Z" fill="#059669" fillOpacity="0.3" />
    </svg>
  )
}

export function TechnicalFestIllustration({ className = 'w-full h-full' }) {
  return (
    <svg
      className={`${className} object-cover`}
      viewBox="0 0 400 180"
      preserveAspectRatio="xMidYMid slice"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Technical festival and innovation hackathon illustration"
    >
      {/* Electric Lilac & Indigo Backdrop */}
      <rect width="400" height="180" fill="#F5F3FF" />

      {/* Circuit board telemetry nodes */}
      <path d="M 20 50 L 120 50 L 150 90 L 260 90 L 290 40 L 380 40" stroke="#7C3AED" strokeWidth="2" strokeOpacity="0.25" fill="none" />
      <path d="M 40 130 L 140 130 L 170 100 L 270 100 L 310 140 L 390 140" stroke="#315BFF" strokeWidth="2" strokeOpacity="0.25" fill="none" />

      <circle cx="120" cy="50" r="4" fill="#7C3AED" />
      <circle cx="260" cy="90" r="4" fill="#315BFF" />
      <circle cx="140" cy="130" r="4" fill="#315BFF" />

      {/* Category stamp */}
      <g transform="translate(24, 26)">
        <rect width="108" height="22" rx="6" fill="#FFFFFF" stroke="#E8E1D8" strokeWidth="1" />
        <text x="10" y="15" fill="#7C3AED" fontSize="10" fontFamily="sans-serif" fontWeight="800" letterSpacing="0.08em">TECH FEST</text>
      </g>

      {/* Center Innovation Prism Card */}
      <g transform="translate(140, 36)">
        <rect width="145" height="110" rx="14" fill="#FFFFFF" stroke="#E8E1D8" strokeWidth="1.5" />
        
        {/* Hackathon 24H badge */}
        <rect x="20" y="20" width="46" height="20" rx="6" fill="#17181D" />
        <text x="28" y="34" fill="#FFFFFF" fontSize="10" fontFamily="sans-serif" fontWeight="900">24H</text>

        <rect x="72" y="20" width="54" height="20" rx="6" fill="#EAF0FF" />
        <text x="78" y="34" fill="#315BFF" fontSize="10" fontFamily="sans-serif" fontWeight="800">SPRINT</text>

        {/* Code telemetry block */}
        <rect x="20" y="52" width="105" height="6" rx="3" fill="#383943" fillOpacity="0.15" />
        <rect x="20" y="66" width="85" height="6" rx="3" fill="#7C3AED" fillOpacity="0.3" />
        <rect x="20" y="80" width="95" height="6" rx="3" fill="#FF6B4A" fillOpacity="0.3" />
      </g>

      {/* Right Graphic: Electric Innovation Star / Lightning Emblem */}
      <circle cx="325" cy="90" r="46" fill="#315BFF" />
      <circle cx="325" cy="90" r="36" fill="#7C3AED" />
      {/* Lightning bolt */}
      <path
        d="M 328 66 L 314 90 L 324 90 L 320 114 L 336 88 L 326 88 Z"
        fill="#FFFFFF"
      />

      {/* Tangerine Innovation Spark */}
      <circle cx="85" cy="100" r="16" fill="#FF6B4A" />
      <text x="79" y="106" fill="#17181D" fontSize="14" fontWeight="bold">★</text>
    </svg>
  )
}

/**
 * Main dispatcher component for category-specific illustrations
 */
export function CategoryIllustration({ category, className = 'w-full h-full' }) {
  switch (category) {
    case 'Workshops':
      return <WorkshopIllustration className={className} />
    case 'Sports':
      return <SportsIllustration className={className} />
    case 'NSS Volunteering':
      return <VolunteeringIllustration className={className} />
    case 'Technical Fest':
      return <TechnicalFestIllustration className={className} />
    default:
      return <WorkshopIllustration className={className} />
  }
}
