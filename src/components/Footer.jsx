import React from 'react'

export function Footer() {
  return (
    <footer className="mt-auto border-t border-neutral-200/90 bg-white py-6 text-xs text-neutral-500">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left">
        <div>
          <p className="font-extrabold text-neutral-900 uppercase tracking-tight">
            CampusPulse • College Events Portal
          </p>
          <p className="text-neutral-500 mt-0.5 text-[11px]">
            Centralized hub for college workshops, sports championships, and campus initiatives.
          </p>
        </div>

        <p className="text-[11px] text-neutral-400 font-medium">
          Demonstration Catalog: All event records are fictional demo entries.
        </p>
      </div>
    </footer>
  )
}
