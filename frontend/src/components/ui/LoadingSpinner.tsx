export function LoadingSpinner() {
  return (
    <div className="flex items-center gap-2">
      <div className="w-6 h-6 bg-ball-red rounded-full animate-bounce-ball border-2 border-black" />
      <span className="text-sm animate-pixel-pulse">Thinking...</span>
    </div>
  )
}
