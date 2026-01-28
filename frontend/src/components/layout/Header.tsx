interface HeaderProps {
  onToggleIndex: () => void
  showIndex: boolean
}

export function Header({ onToggleIndex, showIndex }: HeaderProps) {
  return (
    <header className="bg-cricket-green border-b-4 border-black p-4">
      <div className="max-w-6xl mx-auto flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-ball-red rounded-full border-4 border-black flex items-center justify-center">
            <div className="w-6 h-0.5 bg-white transform rotate-45" />
          </div>
          <h1 className="font-pixel-heading text-xl text-white drop-shadow-[2px_2px_0px_rgba(0,0,0,1)]">
            Cricket Hero
          </h1>
        </div>
        <nav className="flex items-center gap-4">
          <button
            onClick={onToggleIndex}
            className="nes-btn is-warning text-sm"
          >
            {showIndex ? 'Hide Index' : 'Manage Pages'}
          </button>
        </nav>
      </div>
    </header>
  )
}
