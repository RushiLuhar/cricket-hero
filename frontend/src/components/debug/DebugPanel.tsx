import { useState } from 'react'
import type { DebugInfo } from '../../types/api'
import { ChunkCard } from './ChunkCard'
import { TimingBreakdown } from './TimingBreakdown'
import { SystemPromptViewer } from './SystemPromptViewer'

interface DebugPanelProps {
  debug: DebugInfo
}

export function DebugPanel({ debug }: DebugPanelProps) {
  const [expanded, setExpanded] = useState(false)

  return (
    <div className="border-2 border-dashed border-gray-400 bg-gray-50 p-3">
      <button
        onClick={() => setExpanded(!expanded)}
        className="flex items-center justify-between w-full text-left"
      >
        <span className="font-pixel-heading text-xs">Debug Info</span>
        <span className="text-xs">{expanded ? '[-]' : '[+]'}</span>
      </button>

      {expanded && (
        <div className="mt-3 space-y-3">
          {/* Query Analysis */}
          <div className="debug-section">
            <h4 className="font-bold text-xs mb-2">Query Analysis</h4>
            <p className="text-xs">
              <span className="font-bold">Query:</span> {debug.query_analysis.original_query}
            </p>
            <p className="text-xs">
              <span className="font-bold">Cricket-related:</span>{' '}
              {debug.query_analysis.is_cricket_related ? 'Yes' : 'No'}
            </p>
          </div>

          {/* Retrieval */}
          <div className="debug-section">
            <h4 className="font-bold text-xs mb-2">
              Retrieved Chunks ({debug.retrieval.num_chunks_retrieved})
            </h4>
            <div className="max-h-60 overflow-y-auto">
              {debug.retrieval.chunks.map((chunk, idx) => (
                <ChunkCard key={idx} chunk={chunk} index={idx} />
              ))}
            </div>
          </div>

          {/* Generation */}
          <SystemPromptViewer generation={debug.generation} />

          {/* Timing */}
          <TimingBreakdown timing={debug.timing} />
        </div>
      )}
    </div>
  )
}
