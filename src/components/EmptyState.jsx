import React from 'react'

export function EmptyState({ onReset, isCatalogEmpty = false }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-3xl border-2 border-dashed border-slate-200 bg-white/70 px-6 py-14 text-center shadow-xs">
      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
        <svg
          className="h-8 w-8 text-indigo-500"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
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

      <h3 className="text-lg font-bold text-slate-800">
        {isCatalogEmpty ? 'No Events Currently Scheduled' : 'No upcoming events found'}
      </h3>

      <p className="mt-1.5 max-w-md text-sm text-slate-500">
        {isCatalogEmpty
          ? 'There are currently no published campus events in the catalog. Check back soon for new workshops and activities.'
          : 'There are no events matching your search keyword or selected category filter. Try clearing filters to view all scheduled events.'}
      </p>

      {!isCatalogEmpty && onReset && (
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button
            onClick={onReset}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 transition-all cursor-pointer"
          >
            <svg
              className="h-4 w-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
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
