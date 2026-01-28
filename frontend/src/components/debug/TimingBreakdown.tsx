import type { TimingInfo } from '../../types/api'

interface TimingBreakdownProps {
  timing: TimingInfo
}

export function TimingBreakdown({ timing }: TimingBreakdownProps) {
  const retrievalPercent = (timing.retrieval_ms / timing.total_ms) * 100
  const generationPercent = (timing.generation_ms / timing.total_ms) * 100

  return (
    <div className="debug-section">
      <h4 className="font-bold text-xs mb-2">Timing</h4>
      <div className="space-y-2">
        <div>
          <div className="flex justify-between text-xs mb-1">
            <span>Retrieval</span>
            <span>{timing.retrieval_ms.toFixed(0)}ms</span>
          </div>
          <div className="h-3 bg-gray-200 border border-black">
            <div
              className="h-full bg-nes-blue"
              style={{ width: `${retrievalPercent}%` }}
            />
          </div>
        </div>
        <div>
          <div className="flex justify-between text-xs mb-1">
            <span>Generation</span>
            <span>{timing.generation_ms.toFixed(0)}ms</span>
          </div>
          <div className="h-3 bg-gray-200 border border-black">
            <div
              className="h-full bg-cricket-green"
              style={{ width: `${generationPercent}%` }}
            />
          </div>
        </div>
        <div className="text-xs text-right font-bold">
          Total: {timing.total_ms.toFixed(0)}ms
        </div>
      </div>
    </div>
  )
}
