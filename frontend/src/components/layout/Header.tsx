interface HeaderProps {
  onToggleIndex: () => void
  showIndex: boolean
}

export function Header({ onToggleIndex, showIndex }: HeaderProps) {
  return (
    <header className="pitch-bg shadow-broadcast relative z-10">
      <div className="max-w-6xl mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          {/* Logo and Title */}
          <div className="flex items-center gap-4">
            {/* Cricket Emoji */}
            <span className="text-4xl" role="img" aria-label="cricket">🏏</span>

            <div>
              <h1 className="font-display text-2xl text-white tracking-tight">
                CRICKET HERO
              </h1>
              <p className="text-pitch-200 text-sm font-medium -mt-0.5">
                Your Cricket Knowledge Companion
              </p>
            </div>
          </div>

          {/* Actions */}
          <nav className="flex items-center gap-3">
            <button
              onClick={onToggleIndex}
              className="btn-secondary text-sm"
            >
              {showIndex ? (
                <>
                  <svg className="w-4 h-4 inline mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                  Hide Index
                </>
              ) : (
                <>
                  <svg className="w-4 h-4 inline mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                  </svg>
                  Manage Pages
                </>
              )}
            </button>
          </nav>
        </div>
      </div>
    </header>
  )
}
