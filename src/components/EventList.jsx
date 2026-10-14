import React, { useState, useMemo } from 'react'
import { CATEGORIES } from '../data/events'
import { EventCard } from './EventCard'
import { EmptyState } from './EmptyState'

export function EventList({ events = [], onSelectEvent }) {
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
        event.organizer.toLowerCase().includes(query) ||
        event.location.toLowerCase().includes(query) ||
        event.shortDescription.toLowerCase().includes(query)

      return matchesCategory && matchesSearch
    })
  }, [selectedCategory, searchQuery, events])

  const handleResetFilters = () => {
    setSelectedCategory('All')
    setSearchQuery('')
  }

  return (
    <div className="space-y-6 sm:space-y-8 pb-12">
      {/* 1. Editorial Introduction Hero (Unboxed, deliberate line breaks, compact visual composition) */}
      <section className="pt-2 sm:pt-4 pb-2">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 lg:gap-8">
          {/* Left Column: Bold Headline & Description */}
          <div className="flex-1 space-y-3 sm:space-y-4 max-w-2xl">
            {/* Demonstration notice & live feed chip */}
            <div className="flex items-center gap-2 flex-wrap">
              <span className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-black uppercase tracking-wider bg-[#FF6B4A] text-white shadow-2xs">
                <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse"></span>
                Campus Highlights
              </span>
              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#151515]/60 bg-white/80 px-2.5 py-1 rounded-full border border-[#151515]/10">
                <span className="w-1.5 h-1.5 rounded-full bg-[#3155FF]"></span>
                Demo Catalog
              </span>
            </div>

            {/* Deliberate Editorial Line Breaks in Heavy Sans-Serif */}
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-[#151515] uppercase tracking-tighter leading-[0.92]">
              WHAT’S<br />
              HAPPENING<br />
              <span className="text-[#3155FF]">ON CAMPUS?</span>
            </h1>

            {/* Short Supporting Sentence */}
            <p className="text-sm sm:text-base text-[#151515]/75 leading-relaxed font-normal max-w-xl">
              Explore upcoming workshops, athletic championships, hackathons, and volunteer drives curated by university clubs and departments.
            </p>
          </div>

          {/* Right Column: Compact Campus-Event Visual Composition (Desktop paired, stacked on mobile) */}
          <div className="w-full lg:w-auto lg:shrink-0 flex justify-start lg:justify-end">
            <div className="relative w-full sm:w-80 h-44 sm:h-48 rounded-2xl bg-white border border-[#151515]/12 p-4 shadow-sm overflow-hidden flex flex-col justify-between">
              {/* Decorative graphic background shapes */}
              <div className="absolute -top-10 -right-10 w-32 h-32 rounded-full bg-[#C8B5FF]/50 blur-xl pointer-events-none" />
              <div className="absolute -bottom-8 -left-8 w-28 h-28 rounded-full bg-[#FF6B4A]/20 blur-xl pointer-events-none" />

              {/* Graphic badges & artwork cluster */}
              <div className="relative z-10 flex items-center justify-between">
                <span className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[10px] font-black uppercase tracking-wider bg-[#C8B5FF] text-[#151515] border border-[#151515]/15 shadow-2xs">
                  Season 2026
                </span>
                <div className="flex items-center -space-x-1">
                  <div className="w-6 h-6 rounded-full bg-[#3155FF] text-white flex items-center justify-center text-[10px] font-bold border-2 border-white">
                    #1
                  </div>
                  <div className="w-6 h-6 rounded-full bg-[#FF6B4A] text-white flex items-center justify-center text-[10px] font-bold border-2 border-white">
                    ★
                  </div>
                  <div className="w-6 h-6 rounded-full bg-[#C8B5FF] text-[#151515] flex items-center justify-center text-[10px] font-bold border-2 border-white">
                    ⚡
                  </div>
                </div>
              </div>

              {/* Visual geometric art preview */}
              <div className="relative z-10 rounded-xl bg-[#FFF8EF] border border-[#151515]/10 p-2.5 flex items-center gap-3">
                <div className="h-10 w-10 rounded-lg bg-[#3155FF] text-white flex items-center justify-center shrink-0">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-[11px] font-black text-[#151515] uppercase tracking-wide truncate">
                    Curated Activities
                  </div>
                  <div className="text-[10px] text-[#151515]/60 font-medium">
                    Verified organizers & venues
                  </div>
                </div>
              </div>

              {/* Bottom status chip */}
              <div className="relative z-10 flex items-center justify-between text-[11px]">
                <span className="font-bold text-[#151515]/70 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                  Live Catalog
                </span>
                <span className="font-extrabold text-[#3155FF] tracking-tight">
                  {events.length} Events Listed
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Search & Filters (Easy to reach, clear controls) */}
      <section className="space-y-3.5">
        {/* Search Bar */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-lg">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-[#151515]/40">
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by event title, organizer, or venue..."
              className="w-full rounded-xl border border-[#151515]/15 bg-white pl-10 pr-9 py-2.5 text-xs sm:text-sm text-[#151515] placeholder-[#151515]/40 focus:border-[#3155FF] focus:outline-none focus:ring-2 focus:ring-[#3155FF]/20 transition-all shadow-2xs"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute inset-y-0 right-0 flex items-center pr-3 text-[#151515]/40 hover:text-[#151515] cursor-pointer"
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
        <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
          {CATEGORIES.map((category) => {
            const isSelected = selectedCategory === category
            return (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={`rounded-xl px-3.5 py-1.5 text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-[#3155FF] text-white shadow-xs'
                    : 'bg-white text-[#151515]/80 border border-[#151515]/12 hover:border-[#151515]/30 hover:text-[#151515]'
                }`}
              >
                {category}
              </button>
            )
          })}
        </div>
      </section>

      {/* Listing Status Bar & Count */}
      <div className="flex items-center justify-between border-b border-[#151515]/10 pb-2.5 text-xs text-[#151515]/60">
        <div>
          Showing{' '}
          <strong className="text-[#151515] font-black">
            {filteredEvents.length}
          </strong>{' '}
          {filteredEvents.length === 1 ? 'event' : 'events'}
          {selectedCategory !== 'All' && ` in ${selectedCategory}`}
          {searchQuery && ` matching "${searchQuery}"`}
        </div>

        {(selectedCategory !== 'All' || searchQuery) && (
          <button
            onClick={handleResetFilters}
            className="font-bold text-[#3155FF] hover:underline cursor-pointer"
          >
            Clear all filters
          </button>
        )}
      </div>

      {/* Events Grid or Empty State */}
      {filteredEvents.length > 0 ? (
        <section aria-label="Upcoming events grid">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filteredEvents.map((event) => (
              <EventCard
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
