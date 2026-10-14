import React from 'react'

export function EmptyState({ onReset, isCatalogEmpty = false }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#151515]/20 bg-white/80 p-8 sm:p-14 text-center shadow-xs">
      {/* Decorative Icon Badge in Coral & Lilac accents */}
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#C8B5FF] text-[#151515] border border-[#151515]/15 shadow-2xs">
        <svg
          className="h-7 w-7"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5"
          />
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M9.75 12.75l4.5 4.5m0-4.5l-4.5 4.5"
          />
        </svg>
      </div>

      <h3 className="text-xl font-black text-[#151515] tracking-tight uppercase">
        {isCatalogEmpty ? 'No Events Currently Scheduled' : 'No upcoming events found'}
      </h3>

      <p className="mt-2 max-w-md text-xs sm:text-sm text-[#151515]/70 leading-relaxed">
        {isCatalogEmpty
          ? 'There are currently no published campus events in the catalog. Check back soon for new workshops and activities.'
          : 'There are no events matching your search keyword or selected category filter. Try clearing filters to view all scheduled events.'}
      </p>

      {!isCatalogEmpty && onReset && (
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button
            onClick={onReset}
            className="inline-flex items-center gap-2 rounded-xl bg-[#3155FF] hover:bg-[#2044E8] px-4 sm:px-5 py-2.5 text-xs font-bold text-white shadow-xs transition-all cursor-pointer"
          >
            <svg
              className="h-4 w-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
              />
            </svg>
            Reset Filters & Show All Events
          </button>
        </div>
      )}
    </div>
  )
}
