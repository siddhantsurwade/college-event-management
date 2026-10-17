import { PALETTE, STATUS_DEFINITIONS, CONTRAST_RATIOS } from './src/styles/designTokens.js'
import { parseRoute } from './src/utils/useRouter.js'

console.log('=================================================================')
console.log('CAMPUSPULSE STAGE 1: ELECTRIC CAMPUS DESIGN FOUNDATION VERIFICATION')
console.log('=================================================================\n')

let passed = 0
let failed = 0

function assert(condition, desc, extra = '') {
  if (condition) {
    passed++
    console.log(`[PASS] ${desc}`)
    if (extra) console.log(`       ${extra}`)
  } else {
    failed++
    console.error(`[FAIL] ${desc}`)
    if (extra) console.error(`       ${extra}`)
  }
}

// 1. Palette Tokens Verification
console.log('--- 1. Electric Campus Palette Verification ---')
assert(PALETTE.canvas.toUpperCase() === '#FFF8F0', 'Page background is #FFF8F0', PALETTE.canvas)
assert(PALETTE.surface.toUpperCase() === '#FFFFFF', 'White surface is #FFFFFF', PALETTE.surface)
assert(PALETTE.heading.toUpperCase() === '#17181D', 'Headings color is #17181D', PALETTE.heading)
assert(PALETTE.body.toUpperCase() === '#383943', 'Body text color is #383943', PALETTE.body)
assert(PALETTE.muted.toUpperCase() === '#666A75', 'Muted text color is #666A75', PALETTE.muted)
assert(PALETTE.border.toUpperCase() === '#E8E1D8', 'Decorative border is #E8E1D8', PALETTE.border)
assert(PALETTE.primary.toUpperCase() === '#315BFF', 'Primary blue is #315BFF', PALETTE.primary)
assert(PALETTE.primaryHover.toUpperCase() === '#2446D8', 'Primary blue hover is #2446D8', PALETTE.primaryHover)
assert(PALETTE.accent.toUpperCase() === '#FF6B4A', 'Tangerine accent is #FF6B4A', PALETTE.accent)
assert(PALETTE.softBlue.toUpperCase() === '#EAF0FF', 'Soft blue is #EAF0FF', PALETTE.softBlue)

// 2. WCAG 2.1 Luminance and Contrast Calculation
console.log('\n--- 2. WCAG 2.1 Contrast Calculations ---')

function hexToRgb(hex) {
  const clean = hex.replace('#', '')
  return {
    r: parseInt(clean.substring(0, 2), 16),
    g: parseInt(clean.substring(2, 4), 16),
    b: parseInt(clean.substring(4, 6), 16),
  }
}

function srgbToLinear(c) {
  const norm = c / 255
  return norm <= 0.03928 ? norm / 12.92 : Math.pow((norm + 0.055) / 1.055, 2.4)
}

function relativeLuminance(hex) {
  const { r, g, b } = hexToRgb(hex)
  return 0.2126 * srgbToLinear(r) + 0.7152 * srgbToLinear(g) + 0.0722 * srgbToLinear(b)
}

function contrastRatio(hex1, hex2) {
  const l1 = relativeLuminance(hex1)
  const l2 = relativeLuminance(hex2)
  const lighter = Math.max(l1, l2)
  const darker = Math.min(l1, l2)
  return (lighter + 0.05) / (darker + 0.05)
}

const headingOnCanvas = contrastRatio(PALETTE.heading, PALETTE.canvas)
assert(headingOnCanvas >= 7.0, `Headings on Canvas: ${headingOnCanvas.toFixed(2)}:1 >= 7.0:1 (AAA)`)

const bodyOnCanvas = contrastRatio(PALETTE.body, PALETTE.canvas)
assert(bodyOnCanvas >= 7.0, `Body text on Canvas: ${bodyOnCanvas.toFixed(2)}:1 >= 7.0:1 (AAA)`)

const bodyOnSurface = contrastRatio(PALETTE.body, PALETTE.surface)
assert(bodyOnSurface >= 7.0, `Body text on Surface: ${bodyOnSurface.toFixed(2)}:1 >= 7.0:1 (AAA)`)

const mutedOnCanvas = contrastRatio(PALETTE.muted, PALETTE.canvas)
assert(mutedOnCanvas >= 4.5, `Muted text on Canvas: ${mutedOnCanvas.toFixed(2)}:1 >= 4.5:1 (AA)`)

const whiteOnPrimary = contrastRatio('#FFFFFF', PALETTE.primary)
assert(whiteOnPrimary >= 4.5, `White text on Primary: ${whiteOnPrimary.toFixed(2)}:1 >= 4.5:1 (AA)`)

const whiteOnPrimaryHover = contrastRatio('#FFFFFF', PALETTE.primaryHover)
assert(whiteOnPrimaryHover >= 7.0, `White text on Primary Hover: ${whiteOnPrimaryHover.toFixed(2)}:1 >= 7.0:1 (AAA)`)

const darkOnTangerine = contrastRatio(PALETTE.heading, PALETTE.accent)
const whiteOnTangerine = contrastRatio('#FFFFFF', PALETTE.accent)
assert(darkOnTangerine >= 4.5, `Dark text on Tangerine: ${darkOnTangerine.toFixed(2)}:1 >= 4.5:1 (AA pass)`, `White text would fail at ${whiteOnTangerine.toFixed(2)}:1`)

const darkOnSoftBlue = contrastRatio(PALETTE.heading, PALETTE.softBlue)
assert(darkOnSoftBlue >= 7.0, `Dark text on Soft Blue: ${darkOnSoftBlue.toFixed(2)}:1 >= 7.0:1 (AAA)`)

// 3. Status Labels Separation
console.log('\n--- 3. Status Labels (Separated from Brand) ---')
assert(Boolean(STATUS_DEFINITIONS.published), 'Published status defined')
assert(STATUS_DEFINITIONS.published.label === 'Published', 'Published has clear readable text label')
assert(STATUS_DEFINITIONS.published.badgeClass.includes('emerald') || STATUS_DEFINITIONS.published.badgeClass.includes('#065F46') || STATUS_DEFINITIONS.published.badgeClass.includes('#ECFDF5'), 'Published uses green treatment')

assert(Boolean(STATUS_DEFINITIONS.draft), 'Draft status defined')
assert(STATUS_DEFINITIONS.draft.label === 'Draft', 'Draft has clear readable text label')
assert(STATUS_DEFINITIONS.draft.badgeClass.includes('amber') || STATUS_DEFINITIONS.draft.badgeClass.includes('#92400E'), 'Draft uses amber treatment')

assert(Boolean(STATUS_DEFINITIONS.cancelled), 'Cancelled status defined')
assert(STATUS_DEFINITIONS.cancelled.label === 'Cancelled', 'Cancelled has clear readable text label')
assert(STATUS_DEFINITIONS.cancelled.badgeClass.includes('rose') || STATUS_DEFINITIONS.cancelled.badgeClass.includes('red') || STATUS_DEFINITIONS.cancelled.badgeClass.includes('#991B1B'), 'Cancelled uses red treatment')

assert(Boolean(STATUS_DEFINITIONS.blocked), 'Blocked status defined')
assert(STATUS_DEFINITIONS.blocked.label === 'Blocked', 'Blocked has clear readable text label')
assert(STATUS_DEFINITIONS.blocked.badgeClass.includes('gray') || STATUS_DEFINITIONS.blocked.badgeClass.includes('grey') || STATUS_DEFINITIONS.blocked.badgeClass.includes('#374151'), 'Blocked uses neutral-grey treatment')

// Ensure brand colors are not used as statuses
assert(!STATUS_DEFINITIONS.published.badgeClass.includes(PALETTE.primary), 'Brand primary blue not used as published status')
assert(!STATUS_DEFINITIONS.draft.badgeClass.includes(PALETTE.accent), 'Brand tangerine accent not used as draft status')

// 4. Router Integrity
console.log('\n--- 4. Router Route Resolution ---')
// Simulate hash navigation in Node environment
global.window = {
  location: { hash: '#/style-preview', pathname: '/', search: '' },
  scrollTo: () => {},
  addEventListener: () => {},
  removeEventListener: () => {},
}

const styleRoute = parseRoute()
assert(styleRoute.route === 'style-preview', 'Routes #/style-preview to style-preview page', JSON.stringify(styleRoute))

global.window.location.hash = '#/'
const listingRoute = parseRoute()
assert(listingRoute.route === 'listing', 'Routes #/ to listing page without regression', JSON.stringify(listingRoute))

global.window.location.hash = '#/dashboard'
const dashboardRoute = parseRoute()
assert(dashboardRoute.route === 'dashboard', 'Routes #/dashboard to dashboard without regression', JSON.stringify(dashboardRoute))

global.window.location.hash = '#/admin'
const adminRoute = parseRoute()
assert(adminRoute.route === 'admin', 'Routes #/admin to admin panel without regression', JSON.stringify(adminRoute))

global.window.location.hash = '#/login'
const loginRoute = parseRoute()
assert(loginRoute.route === 'login', 'Routes #/login to login without regression', JSON.stringify(loginRoute))

global.window.location.hash = '#/events/ai-ml-workshop-2026'
const eventRoute = parseRoute()
assert(eventRoute.route === 'event' && eventRoute.eventId === 'ai-ml-workshop-2026', 'Routes #/events/:id to event detail without regression', JSON.stringify(eventRoute))

console.log('\n=================================================================')
console.log(`SUMMARY: ${passed} passed, ${failed} failed`)
console.log('=================================================================')

if (failed > 0) {
  process.exit(1)
}
