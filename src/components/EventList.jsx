import React, { useState, useMemo } from 'react'
import { CATEGORIES } from '../data/events'
import { EventCard } from './EventCard'
import { EmptyState } from './EmptyState'

export function EventList({ events = [], onSelectEvent, demo = false }) {
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [searchQuery, setSearchQuery] = useState('')

  // Filter events based on selected category and search input
  const filteredEvents = useMemo(() => {
    const list = Array.isArray(events) ? events : []
    return list.filter((event) => {
      const matchesCategory =
        selectedCategory === 'All' || event.category === selectedCategory

      const query = searchQuery.trim().toLowerCase()
      const matchesSearch =
        !query ||
        event.title.toLowerCase().includes(query) ||
        (event.organizer && event.organizer.toLowerCase().includes(query)) ||
        (event.location && event.location.toLowerCase().includes(query)) ||
        (event.shortDescription && event.shortDescription.toLowerCase().includes(query))

      return matchesCategory && matchesSearch
    })
  }, [selectedCategory, searchQuery, events])

  const handleResetFilters = () => {
    setSelectedCategory('All')
    setSearchQuery('')
  }

  return (
    <div className="space-y-6 sm:space-y-8 pb-12">
      {/* 1. Bold Editorial Hero (Deliberate line breaks and compact visual composition) */}
      <section className="pt-2 sm:pt-4 pb-2">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 lg:gap-8">
          {/* Left Column: Bold Headline & Editorial Copy */}
          <div className="flex-1 space-y-3 sm:space-y-4 max-w-2xl">
            {/* Highlights chip & official calendar badge */}
            <div className="flex items-center gap-2 flex-wrap">
              <span className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-black uppercase tracking-wider bg-[#FF6B4A] text-[#17181D] shadow-2xs">
                <span className="w-1.5 h-1.5 rounded-full bg-[#17181D] animate-pulse"></span>
                Campus Highlights
              </span>
              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#666A75] bg-white px-2.5 py-1 rounded-full border border-[#E8E1D8]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#315BFF]"></span>
                {demo ? 'Student demo' : 'Live Portal'}
              </span>
            </div>

            {/* Deliberate Editorial Line Breaks in Heavy Outfit Display Font */}
            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black text-[#17181D] uppercase tracking-tighter leading-[0.92] break-words">
              WHAT’S<br />
              HAPPENING<br />
              <span className="text-[#315BFF]">ON CAMPUS?</span>
            </h1>

            {/* Supporting Sentence */}
            <p className="text-sm sm:text-base text-[#383943] leading-relaxed font-normal max-w-xl">
              {demo
                ? 'Find a robotics workshop, a badminton match or a volunteer drive. These fictional events are here to explore.'
                : 'Explore upcoming workshops, athletic championships, hackathons, and volunteer drives curated by verified university clubs and departments.'}
            </p>
          </div>

          {/* Right Column: Compact Campus-Event Visual Composition (Desktop paired, stacked on mobile) */}
          <div className="w-full lg:w-auto lg:shrink-0 flex justify-start lg:justify-end">
            <div className="relative w-full sm:w-80 h-44 sm:h-48 rounded-2xl bg-white border border-[#E8E1D8] p-4 sm:p-5 shadow-xs overflow-hidden flex flex-col justify-between">
              {/* Subtle ambient blur accents */}
              <div className="absolute -top-10 -right-10 w-32 h-32 rounded-full bg-[#EAF0FF] blur-xl pointer-events-none" />
              <div className="absolute -bottom-8 -left-8 w-28 h-28 rounded-full bg-[#FFF1EE] blur-xl pointer-events-none" />

              {/* Graphic badges & artwork cluster */}
              <div className="relative z-10 flex items-center justify-between">
                <span className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[10px] font-black uppercase tracking-wider bg-[#EAF0FF] text-[#315BFF] border border-[#315BFF]/30 shadow-2xs">
                  Academic Year 2026
                </span>
                <div className="flex items-center -space-x-1">
                  <div className="w-6 h-6 rounded-full bg-[#315BFF] text-white flex items-center justify-center text-[10px] font-bold border-2 border-white shadow-2xs">
                    ★
                  </div>
                  <div className="w-6 h-6 rounded-full bg-[#FF6B4A] text-[#17181D] flex items-center justify-center text-[10px] font-bold border-2 border-white shadow-2xs">
                    ⚡
                  </div>
                  <div className="w-6 h-6 rounded-full bg-[#EAF0FF] text-[#315BFF] flex items-center justify-center text-[10px] font-bold border-2 border-white shadow-2xs">
                    #1
                  </div>
                </div>
              </div>

              {/* Curated Activity Showcase Card */}
              <div className="relative z-10 rounded-xl bg-[#FFF8F0] border border-[#E8E1D8] p-2.5 flex items-center gap-3">
                <div className="h-10 w-10 rounded-lg bg-[#315BFF] text-white flex items-center justify-center shrink-0 shadow-2xs">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-[11px] font-black text-[#17181D] uppercase tracking-wide truncate">
                    {demo ? 'Explore the calendar' : 'Verified Campus Events'}
                  </div>
                  <div className="text-[10px] text-[#666A75] font-medium">
                    {demo ? 'Choose a category or search by venue' : 'Registered clubs & faculty chairs'}
                  </div>
                </div>
              </div>

              {/* Bottom status chip */}
              <div className="relative z-10 flex items-center justify-between text-[11px]">
                <span className="font-bold text-[#666A75] flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#059669]"></span>
                  {demo ? 'Sample catalog' : 'Live Catalog'}
                </span>
                <span className="font-extrabold text-[#315BFF] tracking-tight">
                  {events.length} {events.length === 1 ? 'Event' : 'Events'}{!demo && ' Active'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Prominent Search & Category Filters */}
      <section className="space-y-3.5">
        {/* Search Bar */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-lg">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-[#666A75]">
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2.2"
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
            </div>
            <input
              type="text"
              aria-label="Search events"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by event title, organizer, or venue..."
              className="electric-focus-surface w-full rounded-xl border border-[#E8E1D8] bg-white pl-10 pr-9 py-2.5 text-xs sm:text-sm text-[#17181D] placeholder-[#666A75] transition-all shadow-2xs"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute inset-y-0 right-0 flex items-center pr-3 text-[#666A75] hover:text-[#17181D] cursor-pointer"
                aria-label="Clear search"
              >
                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            )}
          </div>
        </div>

        {/* Category Filter Pills */}
        <div className="flex flex-wrap items-center gap-2 pb-1">
          {CATEGORIES.map((category) => {
            const isSelected = selectedCategory === category
            return (
              <button
                key={category}
                aria-pressed={isSelected}
                onClick={() => setSelectedCategory(category)}
                className={`electric-focus rounded-xl px-4 py-1.5 text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-[#315BFF] text-white shadow-xs'
                    : 'bg-white text-[#383943] border border-[#E8E1D8] hover:border-[#315BFF] hover:text-[#17181D]'
                }`}
              >
                {category}
              </button>
            )
          })}
        </div>
      </section>

      {/* 3. Listing Status Bar & Count */}
      <div className="flex items-center justify-between border-b border-[#E8E1D8] pb-2.5 text-xs text-[#666A75]">
        <div>
          Showing{' '}
          <strong className="text-[#17181D] font-black">
            {filteredEvents.length}
          </strong>{' '}
          {filteredEvents.length === 1 ? 'event' : 'events'}
          {selectedCategory !== 'All' && (
            <span> in <strong className="text-[#315BFF]">{selectedCategory}</strong></span>
          )}
          {searchQuery && (
            <span> matching &ldquo;<span className="text-[#17181D]">{searchQuery}</span>&rdquo;</span>
          )}
        </div>

        {(selectedCategory !== 'All' || searchQuery) && (
          <button
            onClick={handleResetFilters}
            className="font-bold text-[#315BFF] hover:underline cursor-pointer"
          >
            Clear all filters
          </button>
        )}
      </div>

      {/* 4. Events Grid: Three columns on desktop, two on tablet, one on phones */}
      {filteredEvents.length > 0 ? (
        <section aria-label="Upcoming events grid">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredEvents.map((event) => (
              <EventCard
                demo={demo}
                key={event.id}
                event={event}
                onSelect={onSelectEvent}
              />
            ))}
          </div>
        </section>
      ) : (
        <EmptyState
          onReset={handleResetFilters}
          isCatalogEmpty={!events || events.length === 0}
        />
      )}
    </div>
  )
}
