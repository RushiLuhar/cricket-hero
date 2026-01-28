export function Footer() {
  return (
    <footer className="scoreboard-panel mt-auto">
      <div className="max-w-6xl mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-6">
            {/* Powered by */}
            <div className="flex items-center gap-2">
              <span className="text-gray-400 text-sm">Powered by</span>
              <span className="text-scoreboard-gold font-semibold text-sm">Wikipedia</span>
              <span className="text-gray-500">+</span>
              <span className="text-scoreboard-gold font-semibold text-sm">Claude AI</span>
            </div>
          </div>

          {/* Tagline */}
          <p className="text-gray-500 text-sm">
            Ask me anything about cricket!
          </p>
        </div>
      </div>
    </footer>
  )
}
