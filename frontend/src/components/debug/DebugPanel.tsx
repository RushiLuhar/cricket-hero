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
    <div className="debug-section">
      <button
        onClick={() => setExpanded(!expanded)}
        className="flex items-center justify-between w-full text-left group"
      >
        <span className="font-semibold text-sm text-gray-700 group-hover:text-gray-900">
          Debug Info
        </span>
        <span className={`text-gray-400 transition-transform ${expanded ? 'rotate-180' : ''}`}>
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </span>
      </button>

      {expanded && (
        <div className="mt-4 space-y-4 animate-fade-in">
          {/* Query Analysis */}
          <div className="bg-white rounded-lg p-4 border border-slate-200">
            <h4 className="font-semibold text-sm text-gray-700 mb-3 flex items-center gap-2">
              <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              Query Analysis
            </h4>
            <div className="space-y-2 text-sm">
              <p>
                <span className="font-medium text-gray-600">Query:</span>{' '}
                <span className="text-gray-800">{debug.query_analysis.original_query}</span>
              </p>
              <p className="flex items-center gap-2">
                <span className="font-medium text-gray-600">Cricket-related:</span>
                {debug.query_analysis.is_cricket_related ? (
                  <span className="inline-flex items-center gap-1 text-pitch-700 bg-pitch-50 px-2 py-0.5 rounded-full text-xs font-medium">
                    <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                    Yes
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-gray-600 bg-gray-100 px-2 py-0.5 rounded-full text-xs font-medium">
                    No
                  </span>
                )}
              </p>
            </div>
          </div>

          {/* Retrieval */}
          <div className="bg-white rounded-lg p-4 border border-slate-200">
            <h4 className="font-semibold text-sm text-gray-700 mb-3 flex items-center gap-2">
              <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
              </svg>
              Retrieved Chunks
              <span className="text-gray-400 font-normal">({debug.retrieval.num_chunks_retrieved})</span>
            </h4>
            <div className="max-h-60 overflow-y-auto space-y-2">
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
