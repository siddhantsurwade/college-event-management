import React from 'react'

export function Header({
  demo = false,
  user = null,
  profile = null,
  onLogoClick,
  onOrganizerClick,
  onDashboardClick,
  onAdminPanelClick,
  onSignOut,
}) {
  const isOrgAdmin = Boolean(profile?.isOrgAdmin)

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[#E8E1D8] bg-[#FFF8F0]/95 backdrop-blur-md transition-all">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-3.5 sm:px-6 lg:px-8 py-2.5 sm:py-3.5">
        {/* Brand / Logo */}
        <button
          onClick={onLogoClick}
          className="group flex items-center gap-2 sm:gap-3 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#315BFF] rounded-xl cursor-pointer shrink-0"
          aria-label="Go to upcoming events listing"
        >
          <div className="flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-xl bg-[#315BFF] text-white shadow-xs group-hover:scale-105 transition-transform">
            <svg
              className="h-5 w-5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
              />
            </svg>
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-base sm:text-xl font-black tracking-tight text-[#17181D] group-hover:text-[#315BFF] transition-colors uppercase leading-none">
                CampusPulse
              </span>
            </div>
            <p className="text-[9px] sm:text-[11px] text-[#666A75] font-semibold tracking-wider uppercase mt-0.5 leading-none">
              Events Portal
            </p>
          </div>
        </button>

        {/* Navigation Actions */}
        <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
          <button
            onClick={onLogoClick}
            className="hidden sm:inline-flex text-xs font-bold text-[#17181D]/75 hover:text-[#17181D] px-2.5 sm:px-3 py-1.5 rounded-lg hover:bg-[#17181D]/5 transition-colors cursor-pointer"
          >
            All Events
          </button>

          {demo ? (
            <span className="rounded-full bg-[#EAF0FF] px-3 py-1.5 text-xs font-bold text-[#2446D8]">
              Sample data
            </span>
          ) : user ? (
            <div className="flex items-center gap-1.5 sm:gap-2">
              <button
                onClick={onDashboardClick}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#17181D] bg-white hover:bg-[#FFF8F0] border border-[#E8E1D8] px-2.5 sm:px-3 py-1.5 rounded-lg transition-colors cursor-pointer shadow-2xs"
              >
                <svg className="h-3.5 w-3.5 text-[#315BFF]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                </svg>
                <span>Dashboard</span>
              </button>

              {isOrgAdmin && (
                <button
                  onClick={onAdminPanelClick}
                  className="inline-flex items-center gap-1.5 text-xs font-black text-[#315BFF] bg-[#EAF0FF] hover:bg-[#D5E3FF] border border-[#315BFF]/30 px-2.5 sm:px-3 py-1.5 rounded-lg transition-colors cursor-pointer shadow-2xs"
                >
                  <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                  </svg>
                  <span className="hidden sm:inline">College </span>Admin
                </button>
              )}

              <button
                onClick={onSignOut}
                title="Sign out of organizer account"
                className="text-xs font-bold text-[#666A75] hover:text-rose-600 px-2 sm:px-2.5 py-1.5 rounded-lg hover:bg-rose-50 transition-colors cursor-pointer"
              >
                Sign Out
              </button>
            </div>
          ) : (
            <button
              onClick={onOrganizerClick}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-white bg-[#315BFF] hover:bg-[#2446D8] px-3 sm:px-4 py-1.5 sm:py-2 rounded-xl shadow-xs transition-all cursor-pointer"
            >
              <svg className="h-3.5 w-3.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
              </svg>
              <span>
                <span className="hidden sm:inline">Organizer </span>Sign In
              </span>
            </button>
          )}
        </div>
      </div>
    </header>
  )
}
