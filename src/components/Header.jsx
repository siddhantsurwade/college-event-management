import React from 'react'

export function Header({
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
    <header className="sticky top-0 z-40 w-full border-b border-neutral-200/90 bg-white/95 backdrop-blur-md transition-all">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        {/* Brand / Logo */}
        <button
          onClick={onLogoClick}
          className="group flex items-center gap-2.5 sm:gap-3 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 rounded-lg cursor-pointer"
          aria-label="Go to upcoming events listing"
        >
          <div className="flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-lg bg-[#FFE600] text-black border border-black/15 shadow-2xs group-hover:bg-[#F2DC00] transition-colors">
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
            <div className="flex items-center gap-2">
              <span className="text-lg sm:text-xl font-black tracking-tight text-neutral-950 group-hover:text-black transition-colors uppercase">
                CampusPulse
              </span>
            </div>
            <p className="text-[10px] sm:text-[11px] text-neutral-500 font-semibold tracking-wider uppercase -mt-0.5">
              College Events Portal
            </p>
          </div>
        </button>

        {/* Navigation Actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          <button
            onClick={onLogoClick}
            className="text-xs font-bold text-neutral-700 hover:text-black px-2.5 sm:px-3 py-1.5 rounded-lg hover:bg-neutral-100 transition-colors cursor-pointer"
          >
            All Events
          </button>

          {user ? (
            <div className="flex items-center gap-1.5 sm:gap-2">
              <button
                onClick={onDashboardClick}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-neutral-900 bg-neutral-100 hover:bg-neutral-200 border border-neutral-300 px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
              >
                <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                </svg>
                <span>Dashboard</span>
              </button>

              {isOrgAdmin && (
                <button
                  onClick={onAdminPanelClick}
                  className="inline-flex items-center gap-1.5 text-xs font-black text-black bg-[#FFE600] hover:bg-[#F2DC00] border border-black/15 px-3 py-1.5 rounded-lg transition-colors cursor-pointer shadow-2xs"
                >
                  <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                  </svg>
                  <span>College Admin</span>
                </button>
              )}

              <button
                onClick={onSignOut}
                title="Sign out of organizer account"
                className="text-xs font-bold text-neutral-500 hover:text-rose-600 px-2 sm:px-2.5 py-1.5 rounded-lg hover:bg-rose-50 transition-colors cursor-pointer"
              >
                Sign Out
              </button>
            </div>
          ) : (
            <button
              onClick={onOrganizerClick}
              className="inline-flex items-center gap-1.5 text-xs font-black text-black bg-[#FFE600] hover:bg-[#F2DC00] px-3.5 sm:px-4 py-2 rounded-lg border border-black/15 shadow-2xs transition-all cursor-pointer hover:shadow-xs"
            >
              <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
              </svg>
              <span>Organizer Sign In</span>
            </button>
          )}
        </div>
      </div>
    </header>
  )
}
