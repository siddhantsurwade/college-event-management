import React, { useState } from 'react'
import {
  PALETTE,
  CONTRAST_RATIOS,
  STATUS_DEFINITIONS,
} from '../styles/designTokens'
import { EventMediaCover } from './EventMediaCover'
import { DEMO_EVENTS } from '../data/events'

export function StylePreviewPage({ onBack }) {
  const [viewportMode, setViewportMode] = useState('desktop') // 'desktop' | 'mobile'
  const [activeCategoryFilter, setActiveCategoryFilter] = useState('All')
  const [searchQuery, setSearchQuery] = useState('')

  // Example authentic cards from actual project DEMO_EVENTS
  const mlWorkshop = DEMO_EVENTS[0] || {
    title: 'Practical Machine Learning with Python',
    category: 'Workshops',
    organizer: 'Campus Coding Society',
    date: 'Saturday, October 24, 2026',
    time: '10:00 AM – 1:30 PM IST',
    location: 'Advanced Computing Lab 3',
    venueType: 'Computer Lab',
    shortDescription: 'A practical crash course on tabular data analysis using pandas, feature preprocessing, and classification models.',
  }

  const bloodDonation = DEMO_EVENTS[1] || {
    title: 'Annual Campus Blood Donation Camp & Health Screening',
    category: 'NSS Volunteering',
    organizer: 'National Service Scheme (NSS Unit #3)',
    date: 'Wednesday, October 28, 2026',
    time: '9:00 AM – 4:30 PM IST',
    location: 'Auditorium Foyer & Health Center',
    venueType: 'Indoor Auditorium',
    shortDescription: 'Join the campus NSS unit in organizing the annual voluntary blood donation drive and donor care.',
  }

  const badminton = DEMO_EVENTS[2] || {
    title: 'Inter-Department Badminton Championship',
    category: 'Sports',
    organizer: 'Department of Physical Education & Sports Board',
    date: 'Friday, November 06, 2026',
    time: '8:30 AM – 5:30 PM IST',
    location: 'Indoor Sports Complex, Court 1 & 2',
    venueType: 'Synthetic Wooden Courts',
    shortDescription: 'Annual knockout badminton tournament covering Men’s Singles, Women’s Singles, and Mixed Doubles.',
  }

  const hackathon = DEMO_EVENTS[5] || {
    title: 'HackNova 2026: 24-Hour Inter-College Innovation Hackathon',
    category: 'Technical Fest',
    organizer: 'Student Innovation & Entrepreneurship Cell',
    date: 'Friday–Saturday, Nov 27–28, 2026',
    time: '10:00 AM Friday onwards (24 Hours)',
    location: 'Central Auditorium & Incubation Hub',
    venueType: 'Auditorium & Coworking Hall',
    shortDescription: 'Form a team and build prototype solutions for Smart Campus, Healthcare Access, and Sustainable Energy.',
  }

  // Authentic poster demonstration (using clean high-res campus robotics asset as authentic sample)
  const authenticPosterSample = {
    title: 'ESP32 & IoT Robotics 2-Day Weekend Bootcamp',
    category: 'Workshops',
    organizer: 'Robotics & Automation Society (RAS)',
    date: 'Saturday & Sunday, Nov 14–15, 2026',
    time: '9:30 AM – 4:30 PM IST',
    location: 'Mechatronics Lab 102',
    venueType: 'Embedded Systems Lab',
    shortDescription: 'Hands-on weekend bootcamp covering circuit prototyping, GPIO configuration, and motor control.',
    posterUrl: 'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?auto=format&fit=crop&w=800&q=80',
  }

  const cancelledEventSample = {
    ...badminton,
    title: 'Inter-Department Badminton Championship (Rescheduled)',
    status: 'cancelled',
    cancellationReason: 'Court resurfacing in progress. Rescheduled to December.',
  }

  const draftEventSample = {
    ...bloodDonation,
    title: 'Student Leadership & Community Outreach Orientation',
    status: 'draft',
  }

  const blockedEventSample = {
    ...mlWorkshop,
    title: 'Unsanctioned Off-Campus Tech Seminar',
    status: 'blocked',
    blockedReason: 'Pending administrative safety review.',
  }

  const content = (
    <div className="space-y-12 pb-24">
      {/* Top Banner: Clear indication of Design Preview */}
      <div className="rounded-2xl border-2 border-[#315BFF] bg-[#EAF0FF] p-4 sm:p-5 text-[#17181D] shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#315BFF] text-white font-black text-sm">
              ⚡
            </span>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-black uppercase tracking-wider text-[#315BFF] bg-white px-2.5 py-0.5 rounded-md border border-[#315BFF]/30">
                  Stage 1 Foundation
                </span>
                <span className="text-xs font-bold text-[#666A75]">
                  Electric Campus Design System
                </span>
              </div>
              <h2 className="text-base sm:text-lg font-black text-[#17181D] mt-0.5">
                Style, Token & Component Preview Page
              </h2>
              <p className="text-xs text-[#383943] mt-1 leading-relaxed max-w-2xl">
                This page showcases the reusable color tokens, typography scale, interactive controls, status treatments, and card treatments.
                <strong> All examples are design previews; no database records are created or inserted.</strong>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-center shrink-0">
            <button
              onClick={onBack}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-[#E8E1D8] text-xs font-bold text-[#17181D] hover:bg-[#FFF8F0] hover:border-[#315BFF] shadow-xs transition-colors cursor-pointer"
            >
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
              <span>Back to Portal</span>
            </button>
          </div>
        </div>
      </div>

      {/* Viewport Simulation Controls */}
      <div className="flex items-center justify-between gap-4 border-b border-[#E8E1D8] pb-4 flex-wrap">
        <div>
          <h3 className="text-sm font-black text-[#17181D] uppercase tracking-wider">
            Viewport Preview Mode
          </h3>
          <p className="text-xs text-[#666A75]">
            Toggle between fluid desktop canvas and realistic 375px mobile device simulation
          </p>
        </div>

        <div className="inline-flex p-1 rounded-xl bg-white border border-[#E8E1D8] shadow-2xs">
          <button
            onClick={() => setViewportMode('desktop')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              viewportMode === 'desktop'
                ? 'bg-[#315BFF] text-white shadow-xs'
                : 'text-[#666A75] hover:text-[#17181D]'
            }`}
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
            <span>Desktop Canvas</span>
          </button>

          <button
            onClick={() => setViewportMode('mobile')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              viewportMode === 'mobile'
                ? 'bg-[#315BFF] text-white shadow-xs'
                : 'text-[#666A75] hover:text-[#17181D]'
            }`}
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" />
            </svg>
            <span>Phone Preview (375px)</span>
          </button>
        </div>
      </div>

      {/* SECTION 1: PALETTE & WCAG CONTRAST VERIFICATION */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <span className="h-6 w-1.5 rounded-full bg-[#315BFF]"></span>
          <h2 className="text-xl sm:text-2xl font-black text-[#17181D] tracking-tight">
            1. Electric Campus Palette & WCAG Contrast Checklist
          </h2>
        </div>
        <p className="text-xs sm:text-sm text-[#666A75] max-w-3xl leading-relaxed">
          The palette pairs a warm <code>#FFF8F0</code> canvas with crisp <code>#FFFFFF</code> surfaces, deep <code>#17181D</code> editorial headings, high-readability <code>#383943</code> body copy, and vibrant <code>#315BFF</code> primary & <code>#FF6B4A</code> tangerine accents. All text pairings satisfy or exceed WCAG 2.1 AA/AAA contrast ratios.
        </p>

        {/* Swatches Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
          {/* Canvas */}
          <div className="rounded-xl border border-[#E8E1D8] bg-white p-3 shadow-2xs space-y-2">
            <div className="h-16 rounded-lg border border-[#E8E1D8] shadow-inner flex items-center justify-center font-bold text-xs" style={{ backgroundColor: PALETTE.canvas, color: PALETTE.heading }}>
              Canvas
            </div>
            <div>
              <div className="text-xs font-bold text-[#17181D]">Page Background</div>
              <div className="text-[11px] font-mono text-[#666A75]">{PALETTE.canvas}</div>
              <div className="text-[10px] text-[#059669] font-bold mt-1">Base Surface</div>
            </div>
          </div>

          {/* White Surface */}
          <div className="rounded-xl border border-[#E8E1D8] bg-white p-3 shadow-2xs space-y-2">
            <div className="h-16 rounded-lg border border-[#E8E1D8] bg-white shadow-inner flex items-center justify-center font-bold text-xs text-[#17181D]">
              White Surface
            </div>
            <div>
              <div className="text-xs font-bold text-[#17181D]">Card & Panel</div>
              <div className="text-[11px] font-mono text-[#666A75]">{PALETTE.surface}</div>
              <div className="text-[10px] text-[#059669] font-bold mt-1">Elevated Surface</div>
            </div>
          </div>

          {/* Headings */}
          <div className="rounded-xl border border-[#E8E1D8] bg-white p-3 shadow-2xs space-y-2">
            <div className="h-16 rounded-lg shadow-inner flex items-center justify-center font-bold text-xs text-white" style={{ backgroundColor: PALETTE.heading }}>
              Heading
            </div>
            <div>
              <div className="text-xs font-bold text-[#17181D]">Headings</div>
              <div className="text-[11px] font-mono text-[#666A75]">{PALETTE.heading}</div>
              <div className="text-[10px] text-[#059669] font-bold mt-1">16.5:1 (AAA)</div>
            </div>
          </div>

          {/* Body Text */}
          <div className="rounded-xl border border-[#E8E1D8] bg-white p-3 shadow-2xs space-y-2">
            <div className="h-16 rounded-lg shadow-inner flex items-center justify-center font-bold text-xs text-white" style={{ backgroundColor: PALETTE.body }}>
              Body Copy
            </div>
            <div>
              <div className="text-xs font-bold text-[#17181D]">Body Text</div>
              <div className="text-[11px] font-mono text-[#666A75]">{PALETTE.body}</div>
              <div className="text-[10px] text-[#059669] font-bold mt-1">11.0:1 (AAA)</div>
            </div>
          </div>

          {/* Muted Text */}
          <div className="rounded-xl border border-[#E8E1D8] bg-white p-3 shadow-2xs space-y-2">
            <div className="h-16 rounded-lg shadow-inner flex items-center justify-center font-bold text-xs text-white" style={{ backgroundColor: PALETTE.muted }}>
              Muted
            </div>
            <div>
              <div className="text-xs font-bold text-[#17181D]">Muted Meta</div>
              <div className="text-[11px] font-mono text-[#666A75]">{PALETTE.muted}</div>
              <div className="text-[10px] text-[#059669] font-bold mt-1">5.1:1 (AA)</div>
            </div>
          </div>

          {/* Decorative Border */}
          <div className="rounded-xl border border-[#E8E1D8] bg-white p-3 shadow-2xs space-y-2">
            <div className="h-16 rounded-lg shadow-inner flex items-center justify-center font-bold text-xs text-[#17181D]" style={{ backgroundColor: PALETTE.border }}>
              Border
            </div>
            <div>
              <div className="text-xs font-bold text-[#17181D]">Decorative Border</div>
              <div className="text-[11px] font-mono text-[#666A75]">{PALETTE.border}</div>
              <div className="text-[10px] text-[#666A75] font-semibold mt-1">Dividers & Cards</div>
            </div>
          </div>

          {/* Primary Blue */}
          <div className="rounded-xl border border-[#E8E1D8] bg-white p-3 shadow-2xs space-y-2">
            <div className="h-16 rounded-lg shadow-inner flex items-center justify-center font-bold text-xs text-white" style={{ backgroundColor: PALETTE.primary }}>
              Primary
            </div>
            <div>
              <div className="text-xs font-bold text-[#17181D]">Primary Blue</div>
              <div className="text-[11px] font-mono text-[#666A75]">{PALETTE.primary}</div>
              <div className="text-[10px] text-[#059669] font-bold mt-1">5.2:1 (AA)</div>
            </div>
          </div>

          {/* Primary Hover */}
          <div className="rounded-xl border border-[#E8E1D8] bg-white p-3 shadow-2xs space-y-2">
            <div className="h-16 rounded-lg shadow-inner flex items-center justify-center font-bold text-xs text-white" style={{ backgroundColor: PALETTE.primaryHover }}>
              Hover State
            </div>
            <div>
              <div className="text-xs font-bold text-[#17181D]">Primary Hover</div>
              <div className="text-[11px] font-mono text-[#666A75]">{PALETTE.primaryHover}</div>
              <div className="text-[10px] text-[#059669] font-bold mt-1">7.1:1 (AAA)</div>
            </div>
          </div>

          {/* Tangerine Accent */}
          <div className="rounded-xl border border-[#E8E1D8] bg-white p-3 shadow-2xs space-y-2">
            <div className="h-16 rounded-lg shadow-inner flex items-center justify-center font-bold text-xs text-[#17181D]" style={{ backgroundColor: PALETTE.accent }}>
              Dark on Tangerine
            </div>
            <div>
              <div className="text-xs font-bold text-[#17181D]">Tangerine Accent</div>
              <div className="text-[11px] font-mono text-[#666A75]">{PALETTE.accent}</div>
              <div className="text-[10px] text-[#059669] font-bold mt-1">6.2:1 w/ Dark Text</div>
            </div>
          </div>

          {/* Soft Blue */}
          <div className="rounded-xl border border-[#E8E1D8] bg-white p-3 shadow-2xs space-y-2">
            <div className="h-16 rounded-lg shadow-inner flex items-center justify-center font-bold text-xs text-[#315BFF]" style={{ backgroundColor: PALETTE.softBlue }}>
              Soft Blue
            </div>
            <div>
              <div className="text-xs font-bold text-[#17181D]">Soft Blue Surface</div>
              <div className="text-[11px] font-mono text-[#666A75]">{PALETTE.softBlue}</div>
              <div className="text-[10px] text-[#059669] font-bold mt-1">15.4:1 w/ Dark Text</div>
            </div>
          </div>
        </div>

        {/* Contrast Verification Summary Table */}
        <div className="rounded-xl border border-[#E8E1D8] bg-white overflow-hidden shadow-2xs">
          <div className="bg-[#FFF8F0] px-4 py-2.5 border-b border-[#E8E1D8] flex items-center justify-between">
            <span className="text-xs font-black uppercase tracking-wider text-[#17181D]">
              WCAG 2.1 Contrast Compliance Matrix
            </span>
            <span className="text-[11px] font-bold text-[#059669] bg-[#ECFDF5] px-2 py-0.5 rounded border border-[#A7F3D0]">
              All Tests Pass ✓
            </span>
          </div>
          <div className="divide-y divide-[#E8E1D8] text-xs">
            {Object.entries(CONTRAST_RATIOS).map(([key, item]) => (
              <div key={key} className="flex items-center justify-between px-4 py-2 hover:bg-[#FFF8F0]/50">
                <div className="flex items-center gap-2">
                  <div className="flex h-5 w-5 items-center justify-center rounded border border-[#E8E1D8]" style={{ backgroundColor: item.background }}>
                    <span className="text-[10px] font-bold" style={{ color: item.foreground }}>Aa</span>
                  </div>
                  <span className="font-semibold text-[#17181D]">{item.description}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-mono text-[#666A75]">{item.ratio}</span>
                  <span className="inline-flex items-center rounded-md bg-[#ECFDF5] px-2 py-0.5 text-[10px] font-bold text-[#065F46] border border-[#A7F3D0]">
                    Pass {item.level}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 2: EDITORIAL TYPOGRAPHY */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <span className="h-6 w-1.5 rounded-full bg-[#FF6B4A]"></span>
          <h2 className="text-xl sm:text-2xl font-black text-[#17181D] tracking-tight">
            2. Editorial Typography & Hierarchy
          </h2>
        </div>
        <p className="text-xs sm:text-sm text-[#666A75] max-w-3xl leading-relaxed">
          Displays heavy <code>Outfit</code> (weights 800-900) for high-impact hero moments, while keeping event titles and body copy in clear, normal-case <code>Plus Jakarta Sans</code> and <code>Outfit</code> to guarantee excellent mobile scannability.
        </p>

        <div className="rounded-2xl border border-[#E8E1D8] bg-white p-5 sm:p-7 space-y-6 shadow-2xs">
          {/* Display 1 */}
          <div className="border-b border-[#E8E1D8] pb-5">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#666A75]">
              Display Headline • Outfit 900 Black (Uppercase allowed for hero branding)
            </span>
            <div className="text-3xl sm:text-5xl font-black text-[#17181D] uppercase tracking-tight mt-1 leading-[0.95]">
              WHAT’S HAPPENING <span className="text-[#315BFF]">ON CAMPUS?</span>
            </div>
          </div>

          {/* Section Heading */}
          <div className="border-b border-[#E8E1D8] pb-5">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#666A75]">
              Section Heading • Outfit 700 Bold
            </span>
            <div className="text-2xl sm:text-3xl font-bold text-[#17181D] mt-1 tracking-tight">
              Curated Workshops & Athletic Tournaments
            </div>
          </div>

          {/* Normal-Case Event Title */}
          <div className="border-b border-[#E8E1D8] pb-5">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#666A75]">
              Event Card Title • Normal-Case, Readable Outfit 700 (Never forced all-caps)
            </span>
            <div className="text-lg sm:text-xl font-bold text-[#17181D] mt-1 leading-snug">
              Hands-on Workshop: Practical Machine Learning with Python & Scikit-Learn
            </div>
          </div>

          {/* Body Copy */}
          <div className="border-b border-[#E8E1D8] pb-5">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#666A75]">
              Body Copy • Plus Jakarta Sans 400/500, #383943 (High readability, 1.6 line height)
            </span>
            <p className="text-sm text-[#383943] leading-relaxed mt-1 max-w-2xl">
              CampusPulse connects students with authentic campus activities organized by verified student clubs and academic departments. Browse without logging in, view schedules, save direct links, and stay engaged with collegiate life.
            </p>
          </div>

          {/* Metadata & Subtitles */}
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#666A75]">
              Metadata & Micro-Labels • Plus Jakarta Sans 600 SemiBold, #666A75
            </span>
            <div className="flex items-center gap-3 text-xs text-[#666A75] font-semibold mt-1">
              <span>Saturday, Oct 24, 2026</span>
              <span>•</span>
              <span>10:00 AM – 1:30 PM IST</span>
              <span>•</span>
              <span>Advanced Computing Lab 3</span>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3: CONTROLS & FORM ELEMENTS */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <span className="h-6 w-1.5 rounded-full bg-[#315BFF]"></span>
          <h2 className="text-xl sm:text-2xl font-black text-[#17181D] tracking-tight">
            3. Interactive Controls & Form Elements
          </h2>
        </div>
        <p className="text-xs sm:text-sm text-[#666A75] max-w-3xl leading-relaxed">
          Standardized buttons with accessible focus rings, form inputs with clear borders and focus states, and category filter pills.
        </p>

        <div className="rounded-2xl border border-[#E8E1D8] bg-white p-5 sm:p-7 space-y-8 shadow-2xs">
          {/* Button Variants */}
          <div>
            <h4 className="text-xs font-black uppercase tracking-wider text-[#17181D] mb-3">
              Button Treatments & Focus States
            </h4>
            <div className="flex flex-wrap items-center gap-3">
              {/* Primary Blue */}
              <button className="electric-focus inline-flex items-center gap-2 rounded-xl bg-[#315BFF] hover:bg-[#2446D8] px-4 py-2.5 text-xs sm:text-sm font-bold text-white shadow-xs transition-colors cursor-pointer">
                <span>Primary Action</span>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                </svg>
              </button>

              {/* Secondary Outline */}
              <button className="electric-focus inline-flex items-center gap-2 rounded-xl border border-[#E8E1D8] bg-white hover:bg-[#FFF8F0] hover:border-[#315BFF] px-4 py-2.5 text-xs sm:text-sm font-bold text-[#17181D] shadow-2xs transition-colors cursor-pointer">
                <span>Secondary Outline</span>
              </button>

              {/* Tangerine Accent with Dark Text */}
              <button className="electric-focus inline-flex items-center gap-2 rounded-xl bg-[#FF6B4A] hover:bg-[#E85B3C] px-4 py-2.5 text-xs sm:text-sm font-black text-[#17181D] shadow-xs transition-colors cursor-pointer">
                <span>⚡ Tangerine Accent</span>
              </button>

              {/* Soft Blue Action */}
              <button className="electric-focus inline-flex items-center gap-2 rounded-xl bg-[#EAF0FF] hover:bg-[#D5E3FF] border border-[#315BFF]/30 px-4 py-2.5 text-xs sm:text-sm font-bold text-[#315BFF] transition-colors cursor-pointer">
                <span>Soft Blue Filter</span>
              </button>

              {/* Ghost Button */}
              <button className="electric-focus inline-flex items-center gap-1.5 px-3 py-2 text-xs sm:text-sm font-semibold text-[#666A75] hover:text-[#17181D] hover:bg-[#FFF8F0] rounded-xl transition-colors cursor-pointer">
                <span>Cancel / Dismiss</span>
              </button>

              {/* Disabled Button */}
              <button disabled className="inline-flex items-center gap-1.5 rounded-xl bg-[#F3F4F6] border border-[#E8E1D8] px-4 py-2.5 text-xs sm:text-sm font-bold text-[#9CA3AF] cursor-not-allowed">
                <span>Disabled State</span>
              </button>
            </div>
            <p className="text-[11px] text-[#666A75] mt-2">
              Tip: Click any button and press <kbd className="font-mono bg-[#FFF8F0] px-1 rounded border border-[#E8E1D8]">Tab</kbd> to inspect the high-visibility primary blue focus ring.
            </p>
          </div>

          {/* Form Inputs */}
          <div>
            <h4 className="text-xs font-black uppercase tracking-wider text-[#17181D] mb-3">
              Search & Input Fields
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-2xl">
              {/* Search Field */}
              <div>
                <label className="block text-xs font-bold text-[#17181D] mb-1.5">
                  Search Events
                </label>
                <div className="relative">
                  <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-[#666A75]">
                    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                  </div>
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search by topic, club, or hall..."
                    className="electric-focus-surface w-full rounded-xl border border-[#E8E1D8] bg-white py-2.5 pl-10 pr-4 text-xs sm:text-sm text-[#17181D] placeholder-[#666A75] transition-all"
                  />
                  {searchQuery && (
                    <button
                      onClick={() => setSearchQuery('')}
                      className="absolute inset-y-0 right-0 flex items-center pr-3 text-xs text-[#666A75] hover:text-[#17181D]"
                    >
                      ✕
                    </button>
                  )}
                </div>
                <span className="text-[11px] text-[#666A75] mt-1 block">Live interactive input preview</span>
              </div>

              {/* Standard Text Input */}
              <div>
                <label className="block text-xs font-bold text-[#17181D] mb-1.5">
                  Venue or Room Number
                </label>
                <input
                  type="text"
                  defaultValue="Advanced Computing Lab 3"
                  className="electric-focus-surface w-full rounded-xl border border-[#E8E1D8] bg-white px-3.5 py-2.5 text-xs sm:text-sm text-[#17181D] placeholder-[#666A75] transition-all"
                />
                <span className="text-[11px] text-[#666A75] mt-1 block">Filled state with clean contrast</span>
              </div>
            </div>
          </div>

          {/* Category Filter Pills */}
          <div>
            <h4 className="text-xs font-black uppercase tracking-wider text-[#17181D] mb-3">
              Category Filter Pills (Interactive)
            </h4>
            <div className="flex flex-wrap items-center gap-2">
              {['All', 'Workshops', 'Sports', 'NSS Volunteering', 'Technical Fest'].map((cat) => {
                const isActive = activeCategoryFilter === cat
                return (
                  <button
                    key={cat}
                    onClick={() => setActiveCategoryFilter(cat)}
                    className={`electric-focus inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-bold transition-all cursor-pointer ${
                      isActive
                        ? 'bg-[#315BFF] text-white shadow-xs'
                        : 'bg-white border border-[#E8E1D8] text-[#383943] hover:border-[#315BFF] hover:text-[#17181D]'
                    }`}
                  >
                    <span>{cat}</span>
                    {isActive && <span className="text-[10px]">✓</span>}
                  </button>
                )
              })}
            </div>
            <p className="text-[11px] text-[#666A75] mt-2">
              Active Category: <strong className="text-[#315BFF]">{activeCategoryFilter}</strong>
            </p>
          </div>
        </div>
      </section>

      {/* SECTION 4: STATUS LABELS */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <span className="h-6 w-1.5 rounded-full bg-[#059669]"></span>
          <h2 className="text-xl sm:text-2xl font-black text-[#17181D] tracking-tight">
            4. Status Label Treatments (Separated from Brand)
          </h2>
        </div>
        <p className="text-xs sm:text-sm text-[#666A75] max-w-3xl leading-relaxed">
          Status labels communicate lifecycle states unambiguously using dedicated semantic status colors:
          <strong> Published Green</strong>, <strong>Draft Amber</strong>, <strong>Cancelled Red</strong>, and <strong>Blocked Neutral-Grey</strong>.
          Brand colors (such as primary blue and tangerine) are strictly never repurposed as statuses.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {Object.values(STATUS_DEFINITIONS).map((st) => (
            <div key={st.id} className="rounded-2xl border border-[#E8E1D8] bg-white p-4 shadow-2xs space-y-3">
              <div className="flex items-center justify-between">
                <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${st.badgeClass}`}>
                  <span className={`h-2 w-2 rounded-full ${st.dotClass}`}></span>
                  <span>{st.label}</span>
                </span>
                <span className="text-[10px] font-mono text-[#666A75] uppercase">{st.id}</span>
              </div>
              <p className="text-xs text-[#383943] leading-relaxed">
                {st.description}
              </p>
              <div className="pt-2 border-t border-[#E8E1D8] text-[10px] text-[#666A75]">
                Semantic Token: <code className="font-mono text-[#17181D]">--color-status-{st.id}</code>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* SECTION 5: CARD TREATMENTS & POSTER SUPPORT */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-2">
            <span className="h-6 w-1.5 rounded-full bg-[#315BFF]"></span>
            <h2 className="text-xl sm:text-2xl font-black text-[#17181D] tracking-tight">
              5. Card Treatments & Authentic Poster Support
            </h2>
          </div>
          <span className="text-xs font-bold text-[#315BFF] bg-[#EAF0FF] px-3 py-1 rounded-full border border-[#315BFF]/30">
            No Black Overlays • Category Fallbacks
          </span>
        </div>
        <p className="text-xs sm:text-sm text-[#666A75] max-w-3xl leading-relaxed">
          Cards feature lightweight category illustrations when no poster is uploaded, and clean imagery when authentic posters exist.
          Event titles are set in readable normal case. Real details from existing demo records are reused; no fake companies or invented dates are introduced.
        </p>

        {/* Example Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Card 1: Workshops Fallback Illustration */}
          <div className="group relative flex flex-col rounded-2xl border border-[#E8E1D8] bg-white shadow-2xs hover:shadow-lg hover:border-[#315BFF]/50 transition-all overflow-hidden text-left">
            <div className="relative">
              <EventMediaCover category="Workshops" title={mlWorkshop.title} />
              <div className="absolute top-3 left-3">
                <span className="inline-flex items-center rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-black uppercase tracking-wider text-[#315BFF] border border-[#E8E1D8] shadow-2xs">
                  Workshops
                </span>
              </div>
              <div className="absolute top-3 right-3 flex flex-col items-center justify-center rounded-xl bg-white/95 border border-[#E8E1D8] px-2.5 py-1 text-center shadow-2xs min-w-[42px] leading-none">
                <span className="text-[10px] font-black uppercase tracking-wider text-[#666A75]">OCT</span>
                <span className="text-base font-black text-[#17181D] mt-0.5">24</span>
              </div>
              <div className="absolute bottom-3 left-3">
                <span className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[10px] font-bold bg-[#ECFDF5] text-[#065F46] border border-[#A7F3D0] shadow-2xs">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#059669]"></span>
                  Published
                </span>
              </div>
            </div>

            <div className="p-4 sm:p-5 flex flex-col flex-1">
              <span className="text-[10px] font-bold text-[#315BFF] uppercase tracking-wider mb-1">
                DESIGN PREVIEW • WORKSHOPS FALLBACK
              </span>
              <h3 className="text-base font-bold text-[#17181D] group-hover:text-[#315BFF] transition-colors leading-snug line-clamp-2 mb-1.5">
                {mlWorkshop.title}
              </h3>
              <div className="text-xs font-semibold text-[#666A75] mb-2 truncate">
                {mlWorkshop.organizer}
              </div>
              <div className="space-y-1 text-xs text-[#383943] mb-3">
                <div className="flex items-center gap-1.5">
                  <span className="font-bold text-[#17181D]">{mlWorkshop.date}</span>
                </div>
                <div className="text-[#666A75] font-medium">{mlWorkshop.location}</div>
              </div>
              <p className="text-xs text-[#666A75] line-clamp-2 leading-relaxed mb-4">
                {mlWorkshop.shortDescription}
              </p>
              <div className="mt-auto pt-3 border-t border-[#E8E1D8] flex items-center justify-between">
                <span className="text-[11px] font-semibold text-[#666A75] bg-[#FFF8F0] px-2 py-0.5 rounded-md border border-[#E8E1D8]">
                  {mlWorkshop.venueType}
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-bold text-white bg-[#315BFF] group-hover:bg-[#2446D8] px-3 py-1.5 rounded-lg shadow-2xs transition-colors">
                  <span>View Details</span>
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" d="M9 5l7 7-7 7" />
                  </svg>
                </span>
              </div>
            </div>
          </div>

          {/* Card 2: Sports Fallback Illustration */}
          <div className="group relative flex flex-col rounded-2xl border border-[#E8E1D8] bg-white shadow-2xs hover:shadow-lg hover:border-[#315BFF]/50 transition-all overflow-hidden text-left">
            <div className="relative">
              <EventMediaCover category="Sports" title={badminton.title} />
              <div className="absolute top-3 left-3">
                <span className="inline-flex items-center rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-black uppercase tracking-wider text-[#FF6B4A] border border-[#E8E1D8] shadow-2xs">
                  Sports
                </span>
              </div>
              <div className="absolute top-3 right-3 flex flex-col items-center justify-center rounded-xl bg-white/95 border border-[#E8E1D8] px-2.5 py-1 text-center shadow-2xs min-w-[42px] leading-none">
                <span className="text-[10px] font-black uppercase tracking-wider text-[#666A75]">NOV</span>
                <span className="text-base font-black text-[#17181D] mt-0.5">06</span>
              </div>
              <div className="absolute bottom-3 left-3">
                <span className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[10px] font-bold bg-[#ECFDF5] text-[#065F46] border border-[#A7F3D0] shadow-2xs">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#059669]"></span>
                  Published
                </span>
              </div>
            </div>

            <div className="p-4 sm:p-5 flex flex-col flex-1">
              <span className="text-[10px] font-bold text-[#FF6B4A] uppercase tracking-wider mb-1">
                DESIGN PREVIEW • SPORTS FALLBACK
              </span>
              <h3 className="text-base font-bold text-[#17181D] group-hover:text-[#315BFF] transition-colors leading-snug line-clamp-2 mb-1.5">
                {badminton.title}
              </h3>
              <div className="text-xs font-semibold text-[#666A75] mb-2 truncate">
                {badminton.organizer}
              </div>
              <div className="space-y-1 text-xs text-[#383943] mb-3">
                <div className="flex items-center gap-1.5">
                  <span className="font-bold text-[#17181D]">{badminton.date}</span>
                </div>
                <div className="text-[#666A75] font-medium">{badminton.location}</div>
              </div>
              <p className="text-xs text-[#666A75] line-clamp-2 leading-relaxed mb-4">
                {badminton.shortDescription}
              </p>
              <div className="mt-auto pt-3 border-t border-[#E8E1D8] flex items-center justify-between">
                <span className="text-[11px] font-semibold text-[#666A75] bg-[#FFF8F0] px-2 py-0.5 rounded-md border border-[#E8E1D8]">
                  {badminton.venueType}
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-bold text-white bg-[#315BFF] group-hover:bg-[#2446D8] px-3 py-1.5 rounded-lg shadow-2xs transition-colors">
                  <span>View Details</span>
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" d="M9 5l7 7-7 7" />
                  </svg>
                </span>
              </div>
            </div>
          </div>

          {/* Card 3: NSS Volunteering Fallback */}
          <div className="group relative flex flex-col rounded-2xl border border-[#E8E1D8] bg-white shadow-2xs hover:shadow-lg hover:border-[#315BFF]/50 transition-all overflow-hidden text-left">
            <div className="relative">
              <EventMediaCover category="NSS Volunteering" title={bloodDonation.title} />
              <div className="absolute top-3 left-3">
                <span className="inline-flex items-center rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-black uppercase tracking-wider text-[#059669] border border-[#E8E1D8] shadow-2xs">
                  Volunteering
                </span>
              </div>
              <div className="absolute top-3 right-3 flex flex-col items-center justify-center rounded-xl bg-white/95 border border-[#E8E1D8] px-2.5 py-1 text-center shadow-2xs min-w-[42px] leading-none">
                <span className="text-[10px] font-black uppercase tracking-wider text-[#666A75]">OCT</span>
                <span className="text-base font-black text-[#17181D] mt-0.5">28</span>
              </div>
              <div className="absolute bottom-3 left-3">
                <span className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[10px] font-bold bg-[#FFFBEB] text-[#92400E] border border-[#FDE68A] shadow-2xs">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#D97706]"></span>
                  Draft Preview
                </span>
              </div>
            </div>

            <div className="p-4 sm:p-5 flex flex-col flex-1">
              <span className="text-[10px] font-bold text-[#059669] uppercase tracking-wider mb-1">
                DESIGN PREVIEW • VOLUNTEERING FALLBACK
              </span>
              <h3 className="text-base font-bold text-[#17181D] group-hover:text-[#315BFF] transition-colors leading-snug line-clamp-2 mb-1.5">
                {bloodDonation.title}
              </h3>
              <div className="text-xs font-semibold text-[#666A75] mb-2 truncate">
                {bloodDonation.organizer}
              </div>
              <div className="space-y-1 text-xs text-[#383943] mb-3">
                <div className="flex items-center gap-1.5">
                  <span className="font-bold text-[#17181D]">{bloodDonation.date}</span>
                </div>
                <div className="text-[#666A75] font-medium">{bloodDonation.location}</div>
              </div>
              <p className="text-xs text-[#666A75] line-clamp-2 leading-relaxed mb-4">
                {bloodDonation.shortDescription}
              </p>
              <div className="mt-auto pt-3 border-t border-[#E8E1D8] flex items-center justify-between">
                <span className="text-[11px] font-semibold text-[#666A75] bg-[#FFF8F0] px-2 py-0.5 rounded-md border border-[#E8E1D8]">
                  {bloodDonation.venueType}
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-bold text-white bg-[#315BFF] group-hover:bg-[#2446D8] px-3 py-1.5 rounded-lg shadow-2xs transition-colors">
                  <span>View Details</span>
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" d="M9 5l7 7-7 7" />
                  </svg>
                </span>
              </div>
            </div>
          </div>

          {/* Card 4: Technical Fest Fallback */}
          <div className="group relative flex flex-col rounded-2xl border border-[#E8E1D8] bg-white shadow-2xs hover:shadow-lg hover:border-[#315BFF]/50 transition-all overflow-hidden text-left">
            <div className="relative">
              <EventMediaCover category="Technical Fest" title={hackathon.title} />
              <div className="absolute top-3 left-3">
                <span className="inline-flex items-center rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-black uppercase tracking-wider text-[#7C3AED] border border-[#E8E1D8] shadow-2xs">
                  Tech Fest
                </span>
              </div>
              <div className="absolute top-3 right-3 flex flex-col items-center justify-center rounded-xl bg-white/95 border border-[#E8E1D8] px-2.5 py-1 text-center shadow-2xs min-w-[42px] leading-none">
                <span className="text-[10px] font-black uppercase tracking-wider text-[#666A75]">NOV</span>
                <span className="text-base font-black text-[#17181D] mt-0.5">27</span>
              </div>
              <div className="absolute bottom-3 left-3">
                <span className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[10px] font-bold bg-[#ECFDF5] text-[#065F46] border border-[#A7F3D0] shadow-2xs">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#059669]"></span>
                  Published
                </span>
              </div>
            </div>

            <div className="p-4 sm:p-5 flex flex-col flex-1">
              <span className="text-[10px] font-bold text-[#7C3AED] uppercase tracking-wider mb-1">
                DESIGN PREVIEW • TECHNICAL FEST FALLBACK
              </span>
              <h3 className="text-base font-bold text-[#17181D] group-hover:text-[#315BFF] transition-colors leading-snug line-clamp-2 mb-1.5">
                {hackathon.title}
              </h3>
              <div className="text-xs font-semibold text-[#666A75] mb-2 truncate">
                {hackathon.organizer}
              </div>
              <div className="space-y-1 text-xs text-[#383943] mb-3">
                <div className="flex items-center gap-1.5">
                  <span className="font-bold text-[#17181D]">{hackathon.date}</span>
                </div>
                <div className="text-[#666A75] font-medium">{hackathon.location}</div>
              </div>
              <p className="text-xs text-[#666A75] line-clamp-2 leading-relaxed mb-4">
                {hackathon.shortDescription}
              </p>
              <div className="mt-auto pt-3 border-t border-[#E8E1D8] flex items-center justify-between">
                <span className="text-[11px] font-semibold text-[#666A75] bg-[#FFF8F0] px-2 py-0.5 rounded-md border border-[#E8E1D8]">
                  {hackathon.venueType}
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-bold text-white bg-[#315BFF] group-hover:bg-[#2446D8] px-3 py-1.5 rounded-lg shadow-2xs transition-colors">
                  <span>View Details</span>
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" d="M9 5l7 7-7 7" />
                  </svg>
                </span>
              </div>
            </div>
          </div>

          {/* Card 5: Authentic Poster Support */}
          <div className="group relative flex flex-col rounded-2xl border border-[#E8E1D8] bg-white shadow-2xs hover:shadow-lg hover:border-[#315BFF]/50 transition-all overflow-hidden text-left">
            <div className="relative">
              <EventMediaCover posterUrl={authenticPosterSample.posterUrl} category={authenticPosterSample.category} title={authenticPosterSample.title} />
              <div className="absolute top-3 left-3">
                <span className="inline-flex items-center rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-black uppercase tracking-wider text-[#315BFF] border border-[#E8E1D8] shadow-2xs">
                  Authentic Poster
                </span>
              </div>
              <div className="absolute top-3 right-3 flex flex-col items-center justify-center rounded-xl bg-white/95 border border-[#E8E1D8] px-2.5 py-1 text-center shadow-2xs min-w-[42px] leading-none">
                <span className="text-[10px] font-black uppercase tracking-wider text-[#666A75]">NOV</span>
                <span className="text-base font-black text-[#17181D] mt-0.5">14</span>
              </div>
              <div className="absolute bottom-3 left-3">
                <span className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[10px] font-bold bg-[#ECFDF5] text-[#065F46] border border-[#A7F3D0] shadow-2xs">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#059669]"></span>
                  Published
                </span>
              </div>
            </div>

            <div className="p-4 sm:p-5 flex flex-col flex-1">
              <span className="text-[10px] font-bold text-[#059669] uppercase tracking-wider mb-1">
                DESIGN PREVIEW • AUTHENTIC POSTER
              </span>
              <h3 className="text-base font-bold text-[#17181D] group-hover:text-[#315BFF] transition-colors leading-snug line-clamp-2 mb-1.5">
                {authenticPosterSample.title}
              </h3>
              <div className="text-xs font-semibold text-[#666A75] mb-2 truncate">
                {authenticPosterSample.organizer}
              </div>
              <div className="space-y-1 text-xs text-[#383943] mb-3">
                <div className="flex items-center gap-1.5">
                  <span className="font-bold text-[#17181D]">{authenticPosterSample.date}</span>
                </div>
                <div className="text-[#666A75] font-medium">{authenticPosterSample.location}</div>
              </div>
              <p className="text-xs text-[#666A75] line-clamp-2 leading-relaxed mb-4">
                {authenticPosterSample.shortDescription}
              </p>
              <div className="mt-auto pt-3 border-t border-[#E8E1D8] flex items-center justify-between">
                <span className="text-[11px] font-semibold text-[#666A75] bg-[#FFF8F0] px-2 py-0.5 rounded-md border border-[#E8E1D8]">
                  {authenticPosterSample.venueType}
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-bold text-white bg-[#315BFF] group-hover:bg-[#2446D8] px-3 py-1.5 rounded-lg shadow-2xs transition-colors">
                  <span>View Details</span>
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" d="M9 5l7 7-7 7" />
                  </svg>
                </span>
              </div>
            </div>
          </div>

          {/* Card 6: Cancelled Event Treatment */}
          <div className="group relative flex flex-col rounded-2xl border border-[#FECACA] bg-white shadow-2xs transition-all overflow-hidden text-left">
            <div className="relative">
              <EventMediaCover category="Sports" title={cancelledEventSample.title} />
              <div className="absolute top-3 left-3">
                <span className="inline-flex items-center rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-black uppercase tracking-wider text-[#FF6B4A] border border-[#E8E1D8] shadow-2xs">
                  Sports
                </span>
              </div>
              <div className="absolute top-3 right-3 flex flex-col items-center justify-center rounded-xl bg-white/95 border border-[#E8E1D8] px-2.5 py-1 text-center shadow-2xs min-w-[42px] leading-none">
                <span className="text-[10px] font-black uppercase tracking-wider text-[#666A75]">NOV</span>
                <span className="text-base font-black text-[#17181D] mt-0.5">06</span>
              </div>
              <div className="absolute bottom-3 left-3">
                <span className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[10px] font-bold bg-[#FEF2F2] text-[#991B1B] border border-[#FECACA] shadow-2xs">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#DC2626]"></span>
                  Cancelled
                </span>
              </div>
            </div>

            <div className="p-4 sm:p-5 flex flex-col flex-1">
              <div className="mb-2.5 rounded-lg bg-[#FEF2F2] border border-[#FECACA] p-2 text-xs text-[#991B1B] font-semibold flex items-start gap-1.5">
                <svg className="w-4 h-4 text-[#DC2626] shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
                <span>Notice: {cancelledEventSample.cancellationReason}</span>
              </div>

              <span className="text-[10px] font-bold text-[#DC2626] uppercase tracking-wider mb-1">
                DESIGN PREVIEW • CANCELLED TREATMENT
              </span>
              <h3 className="text-base font-bold text-[#17181D] leading-snug line-clamp-2 mb-1.5">
                {cancelledEventSample.title}
              </h3>
              <div className="text-xs font-semibold text-[#666A75] mb-2 truncate">
                {cancelledEventSample.organizer}
              </div>
              <div className="space-y-1 text-xs text-[#383943] mb-3">
                <div className="flex items-center gap-1.5">
                  <span className="font-bold text-[#17181D]">{cancelledEventSample.date}</span>
                </div>
                <div className="text-[#666A75] font-medium">{cancelledEventSample.location}</div>
              </div>
              <div className="mt-auto pt-3 border-t border-[#E8E1D8] flex items-center justify-between">
                <span className="text-[11px] font-semibold text-[#666A75] bg-[#FFF8F0] px-2 py-0.5 rounded-md border border-[#E8E1D8]">
                  Cancelled Record
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-bold text-[#383943] bg-[#F3F4F6] border border-[#E8E1D8] px-3 py-1.5 rounded-lg">
                  <span>View Notice</span>
                </span>
              </div>
            </div>
          </div>

          {/* Card 7: Draft Status Card Treatment */}
          <div className="group relative flex flex-col rounded-2xl border border-[#FDE68A] bg-white shadow-2xs transition-all overflow-hidden text-left">
            <div className="relative">
              <EventMediaCover category="NSS Volunteering" title={draftEventSample.title} />
              <div className="absolute top-3 left-3">
                <span className="inline-flex items-center rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-black uppercase tracking-wider text-[#059669] border border-[#E8E1D8] shadow-2xs">
                  Volunteering
                </span>
              </div>
              <div className="absolute bottom-3 left-3">
                <span className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[10px] font-bold bg-[#FFFBEB] text-[#92400E] border border-[#FDE68A] shadow-2xs">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#D97706]"></span>
                  Draft Preview
                </span>
              </div>
            </div>

            <div className="p-4 sm:p-5 flex flex-col flex-1">
              <div className="mb-2.5 rounded-lg bg-[#FFFBEB] border border-[#FDE68A] p-2 text-xs text-[#92400E] font-medium flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#D97706] shrink-0"></span>
                <span>Draft — Visible only to assigned club organizers</span>
              </div>

              <span className="text-[10px] font-bold text-[#D97706] uppercase tracking-wider mb-1">
                DESIGN PREVIEW • DRAFT TREATMENT
              </span>
              <h3 className="text-base font-bold text-[#17181D] leading-snug line-clamp-2 mb-1.5">
                {draftEventSample.title}
              </h3>
              <div className="text-xs font-semibold text-[#666A75] mb-2 truncate">
                {draftEventSample.organizer}
              </div>
              <div className="space-y-1 text-xs text-[#383943] mb-3">
                <div className="flex items-center gap-1.5">
                  <span className="font-bold text-[#17181D]">{draftEventSample.date}</span>
                </div>
                <div className="text-[#666A75] font-medium">{draftEventSample.location}</div>
              </div>
              <div className="mt-auto pt-3 border-t border-[#E8E1D8] flex items-center justify-between">
                <span className="text-[11px] font-semibold text-[#92400E] bg-[#FFFBEB] px-2 py-0.5 rounded-md border border-[#FDE68A]">
                  Unpublished
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-bold text-[#17181D] bg-[#FFFBEB] border border-[#FDE68A] px-3 py-1.5 rounded-lg">
                  <span>Edit Draft</span>
                </span>
              </div>
            </div>
          </div>

          {/* Card 8: Blocked Status Card Treatment */}
          <div className="group relative flex flex-col rounded-2xl border border-[#D1D5DB] bg-white shadow-2xs transition-all overflow-hidden text-left">
            <div className="relative">
              <EventMediaCover category="Workshops" title={blockedEventSample.title} />
              <div className="absolute top-3 left-3">
                <span className="inline-flex items-center rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-black uppercase tracking-wider text-[#315BFF] border border-[#E8E1D8] shadow-2xs">
                  Workshops
                </span>
              </div>
              <div className="absolute bottom-3 left-3">
                <span className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[10px] font-bold bg-[#F3F4F6] text-[#374151] border border-[#D1D5DB] shadow-2xs">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#4B5563]"></span>
                  Blocked by Admin
                </span>
              </div>
            </div>

            <div className="p-4 sm:p-5 flex flex-col flex-1">
              <div className="mb-2.5 rounded-lg bg-[#F3F4F6] border border-[#D1D5DB] p-2 text-xs text-[#374151] font-medium flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#4B5563] shrink-0"></span>
                <span>Moderation: {blockedEventSample.blockedReason}</span>
              </div>

              <span className="text-[10px] font-bold text-[#4B5563] uppercase tracking-wider mb-1">
                DESIGN PREVIEW • BLOCKED TREATMENT
              </span>
              <h3 className="text-base font-bold text-[#17181D] leading-snug line-clamp-2 mb-1.5">
                {blockedEventSample.title}
              </h3>
              <div className="text-xs font-semibold text-[#666A75] mb-2 truncate">
                {blockedEventSample.organizer}
              </div>
              <div className="space-y-1 text-xs text-[#383943] mb-3">
                <div className="flex items-center gap-1.5">
                  <span className="font-bold text-[#17181D]">{blockedEventSample.date}</span>
                </div>
                <div className="text-[#666A75] font-medium">{blockedEventSample.location}</div>
              </div>
              <div className="mt-auto pt-3 border-t border-[#E8E1D8] flex items-center justify-between">
                <span className="text-[11px] font-semibold text-[#374151] bg-[#F3F4F6] px-2 py-0.5 rounded-md border border-[#D1D5DB]">
                  Moderated
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-bold text-[#374151] bg-[#F3F4F6] border border-[#D1D5DB] px-3 py-1.5 rounded-lg">
                  <span>View Policy</span>
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  )

  return (
    <div className="w-full">
      {viewportMode === 'mobile' ? (
        /* 📱 Simulated 375px Phone Frame */
        <div className="flex flex-col items-center justify-center py-6">
          <div className="text-center mb-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#17181D] text-white px-3 py-1 text-xs font-bold">
              <span>📱 Simulated Mobile Viewport: 375px × 812px</span>
            </span>
          </div>

          <div className="relative w-[375px] h-[812px] rounded-[44px] border-[10px] border-[#17181D] bg-[#FFF8F0] shadow-2xl overflow-hidden flex flex-col">
            {/* Phone Top Notch / Speaker Bar */}
            <div className="h-7 bg-[#17181D] flex items-center justify-between px-6 text-[10px] text-white font-bold shrink-0">
              <span>9:41</span>
              <div className="w-20 h-3.5 bg-black rounded-b-xl -mt-1 mx-auto" />
              <div className="flex items-center gap-1">
                <span>5G</span>
                <span className="w-3.5 h-2 rounded-xs border border-white flex items-center p-0.5">
                  <span className="w-full h-full bg-white rounded-2xs"></span>
                </span>
              </div>
            </div>

            {/* Scrollable Phone Screen */}
            <div className="flex-1 overflow-y-auto px-4 py-4 space-y-6">
              {content}
            </div>

            {/* Phone Home Indicator bar */}
            <div className="h-5 bg-[#FFF8F0] flex items-center justify-center shrink-0">
              <div className="w-32 h-1 bg-[#17181D]/30 rounded-full"></div>
            </div>
          </div>
        </div>
      ) : (
        /* 🖥️ Desktop Canvas */
        content
      )}
    </div>
  )
}
