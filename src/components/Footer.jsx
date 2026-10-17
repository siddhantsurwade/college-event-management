import React from 'react'

export function Footer() {
  return (
    <footer className="mt-auto border-t border-[#E8E1D8] bg-[#FFF8F0] py-6 text-xs text-[#666A75]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left">
        <div>
          <p className="font-extrabold text-[#17181D] uppercase tracking-tight">
            CampusPulse • College Events Portal
          </p>
          <p className="text-[#666A75] mt-0.5 text-[11px]">
            Centralized hub for college workshops, sports competitions, and campus initiatives.
          </p>
        </div>

        <p className="text-[11px] text-[#666A75] font-medium">
          Demonstration Catalog: All event records are fictional demo entries.
        </p>
      </div>
    </footer>
  )
}

