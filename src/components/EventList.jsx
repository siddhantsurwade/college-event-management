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
    <div className="space-y-6 pb-12">
      {/* Compact Introduction (Inspired by editorial reference) */}
      <section className="rounded-xl sm:rounded-2xl border border-neutral-200/90 bg-white p-5 sm:p-7 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pb-3.5 mb-3.5 border-b border-neutral-100">
          <div className="inline-flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[11px] font-black uppercase tracking-wider bg-[#FFE600] text-black border border-black/15 shadow-2xs">
              <span className="w-1.5 h-1.5 rounded-full bg-black animate-pulse"></span>
              Live Campus Feed
            </span>
          </div>

          <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-neutral-500 bg-neutral-100 px-2.5 py-1 rounded-md border border-neutral-200/60">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400"></span>
            Demonstration Notice: Fictional campus events catalog
          </div>
        </div>

        <div className="space-y-2">
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight text-neutral-950 uppercase leading-none">
            WHAT’S HAPPENING ON CAMPUS?
          </h1>
          <p className="text-xs sm:text-sm text-neutral-600 max-w-2xl leading-relaxed">
            Discover upcoming workshops, sports championships, technical competitions, and volunteering drives happening across the campus.
          </p>
        </div>
      </section>

      {/* Search and Filters */}
      <section className="space-y-3.5">
        {/* Search Input */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-neutral-400">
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
              className="w-full rounded-lg sm:rounded-xl border border-neutral-300 bg-white pl-10 pr-9 py-2.5 text-xs sm:text-sm text-neutral-900 placeholder-neutral-400 focus:border-neutral-900 focus:outline-none focus:ring-1 focus:ring-neutral-900 transition-all shadow-xs"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute inset-y-0 right-0 flex items-center pr-3 text-neutral-400 hover:text-neutral-700 cursor-pointer"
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
                className={`rounded-lg px-3.5 py-1.5 text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-[#FFE600] text-black border border-black/20 shadow-xs'
                    : 'bg-white text-neutral-700 border border-neutral-200/90 hover:border-neutral-400 hover:text-black'
                }`}
              >
                {category}
              </button>
            )
          })}
        </div>
      </section>

      {/* Listing Status Bar & Count */}
      <div className="flex items-center justify-between border-b border-neutral-200 pb-2.5 text-xs text-neutral-500">
        <div>
          Showing{' '}
          <strong className="text-neutral-950 font-bold">
            {filteredEvents.length}
          </strong>{' '}
          {filteredEvents.length === 1 ? 'event' : 'events'}
          {selectedCategory !== 'All' && ` in ${selectedCategory}`}
          {searchQuery && ` matching "${searchQuery}"`}
        </div>

        {(selectedCategory !== 'All' || searchQuery) && (
          <button
            onClick={handleResetFilters}
            className="font-black text-neutral-900 hover:underline cursor-pointer"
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
