import type { TimingInfo } from '../../types/api'

interface TimingBreakdownProps {
  timing: TimingInfo
}

export function TimingBreakdown({ timing }: TimingBreakdownProps) {
  const retrievalPercent = (timing.retrieval_ms / timing.total_ms) * 100
  const generationPercent = (timing.generation_ms / timing.total_ms) * 100

  return (
    <div className="bg-white rounded-lg p-4 border border-slate-200">
      <h4 className="font-semibold text-sm text-gray-700 mb-3 flex items-center gap-2">
        <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        Timing
      </h4>
      <div className="space-y-3">
        <div>
          <div className="flex justify-between text-xs text-gray-600 mb-1.5">
            <span>Retrieval</span>
            <span className="font-mono">{timing.retrieval_ms.toFixed(0)}ms</span>
          </div>
          <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-broadcast-sky rounded-full transition-all"
              style={{ width: `${retrievalPercent}%` }}
            />
          </div>
        </div>
        <div>
          <div className="flex justify-between text-xs text-gray-600 mb-1.5">
            <span>Generation</span>
            <span className="font-mono">{timing.generation_ms.toFixed(0)}ms</span>
          </div>
          <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-pitch-500 rounded-full transition-all"
              style={{ width: `${generationPercent}%` }}
            />
          </div>
        </div>
        <div className="pt-2 border-t border-gray-100 flex justify-between items-center">
          <span className="text-xs text-gray-500">Total</span>
          <span className="font-mono text-sm font-semibold text-gray-900">{timing.total_ms.toFixed(0)}ms</span>
        </div>
      </div>
    </div>
  )
}
