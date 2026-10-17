/**
 * Electric Campus Design System Tokens (Stage 1 Foundation)
 * 
 * Palette:
 * - Page background: #FFF8F0
 * - White surfaces: #FFFFFF
 * - Headings: #17181D
 * - Body text: #383943
 * - Muted text: #666A75
 * - Decorative borders: #E8E1D8
 * - Primary blue: #315BFF; hover: #2446D8
 * - Tangerine accent: #FF6B4A, paired with dark text (#17181D)
 * - Soft blue: #EAF0FF
 * 
 * Status treatments (strictly separated from brand colours):
 * - Published: Green (#ECFDF5 bg, #065F46 text, #A7F3D0 border)
 * - Draft: Amber (#FFFBEB bg, #92400E text, #FDE68A border)
 * - Cancelled: Red (#FEF2F2 bg, #991B1B text, #FECACA border)
 * - Blocked: Neutral-grey (#F3F4F6 bg, #374151 text, #D1D5DB border)
 */

export const PALETTE = {
  canvas: '#FFF8F0',
  surface: '#FFFFFF',
  heading: '#17181D',
  body: '#383943',
  muted: '#666A75',
  border: '#E8E1D8',
  primary: '#315BFF',
  primaryHover: '#2446D8',
  accent: '#FF6B4A',
  accentDarkText: '#17181D',
  softBlue: '#EAF0FF',
}

export const CONTRAST_RATIOS = {
  headingOnCanvas: {
    ratio: '16.5:1',
    level: 'AAA',
    foreground: '#17181D',
    background: '#FFF8F0',
    description: 'Headings on Canvas',
  },
  bodyOnCanvas: {
    ratio: '11.0:1',
    level: 'AAA',
    foreground: '#383943',
    background: '#FFF8F0',
    description: 'Body Copy on Canvas',
  },
  bodyOnSurface: {
    ratio: '11.6:1',
    level: 'AAA',
    foreground: '#383943',
    background: '#FFFFFF',
    description: 'Body Copy on White Surface',
  },
  mutedOnCanvas: {
    ratio: '5.1:1',
    level: 'AA',
    foreground: '#666A75',
    background: '#FFF8F0',
    description: 'Muted Text on Canvas',
  },
  mutedOnSurface: {
    ratio: '5.4:1',
    level: 'AA',
    foreground: '#666A75',
    background: '#FFFFFF',
    description: 'Muted Text on White Surface',
  },
  whiteOnPrimary: {
    ratio: '5.2:1',
    level: 'AA',
    foreground: '#FFFFFF',
    background: '#315BFF',
    description: 'White Text on Primary Blue',
  },
  whiteOnPrimaryHover: {
    ratio: '7.1:1',
    level: 'AAA',
    foreground: '#FFFFFF',
    background: '#2446D8',
    description: 'White Text on Primary Hover',
  },
  darkOnTangerine: {
    ratio: '6.2:1',
    level: 'AA Large & AAA',
    foreground: '#17181D',
    background: '#FF6B4A',
    description: 'Dark Text on Tangerine Accent (Recommended)',
  },
  darkOnSoftBlue: {
    ratio: '15.4:1',
    level: 'AAA',
    foreground: '#17181D',
    background: '#EAF0FF',
    description: 'Dark Text on Soft Blue',
  },
  primaryOnSoftBlue: {
    ratio: '4.6:1',
    level: 'AA',
    foreground: '#315BFF',
    background: '#EAF0FF',
    description: 'Primary Blue on Soft Blue',
  },
}

export const STATUS_DEFINITIONS = {
  published: {
    id: 'published',
    label: 'Published',
    badgeClass: 'bg-[#ECFDF5] text-[#065F46] border border-[#A7F3D0]',
    dotClass: 'bg-[#059669]',
    cardBorderClass: 'border-[#A7F3D0]/60',
    description: 'Live and publicly visible to all campus visitors',
  },
  draft: {
    id: 'draft',
    label: 'Draft',
    badgeClass: 'bg-[#FFFBEB] text-[#92400E] border border-[#FDE68A]',
    dotClass: 'bg-[#D97706]',
    cardBorderClass: 'border-[#FDE68A]/80',
    description: 'Under review or editing; visible only to authorized organizers',
  },
  cancelled: {
    id: 'cancelled',
    label: 'Cancelled',
    badgeClass: 'bg-[#FEF2F2] text-[#991B1B] border border-[#FECACA]',
    dotClass: 'bg-[#DC2626]',
    cardBorderClass: 'border-[#FECACA]',
    description: 'Event discontinued with public cancellation banner & reason',
  },
  blocked: {
    id: 'blocked',
    label: 'Blocked',
    badgeClass: 'bg-[#F3F4F6] text-[#374151] border border-[#D1D5DB]',
    dotClass: 'bg-[#4B5563]',
    cardBorderClass: 'border-[#D1D5DB]',
    description: 'Suspended by campus administrators pending compliance review',
  },
}

export const CATEGORY_DEFINITIONS = {
  Workshops: {
    label: 'Workshops',
    colorHex: '#315BFF',
    bgHex: '#EAF0FF',
    accentHex: '#FF6B4A',
    theme: 'tech-learning',
  },
  Sports: {
    label: 'Sports',
    colorHex: '#FF6B4A',
    bgHex: '#FFF1EE',
    accentHex: '#315BFF',
    theme: 'athletics',
  },
  'NSS Volunteering': {
    label: 'NSS Volunteering',
    colorHex: '#059669',
    bgHex: '#ECFDF5',
    accentHex: '#FF6B4A',
    theme: 'community-service',
  },
  'Technical Fest': {
    label: 'Technical Fest',
    colorHex: '#7C3AED',
    bgHex: '#F3E8FF',
    accentHex: '#315BFF',
    theme: 'hackathon-innovation',
  },
}
