export function LoadingSpinner() {
  return (
    <div className="flex items-center gap-3">
      {/* Animated cricket ball */}
      <div className="relative">
        <div className="w-6 h-6 rounded-full bg-gradient-to-br from-red-500 to-red-700 animate-bounce-ball shadow-md">
          {/* Seam line */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-4 h-[1px] bg-white/60 rounded-full" />
          </div>
        </div>
      </div>
      <span className="text-sm text-gray-500 font-medium">Thinking...</span>
    </div>
  )
}
