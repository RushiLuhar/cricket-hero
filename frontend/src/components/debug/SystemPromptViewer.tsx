import { useState } from 'react'
import type { GenerationInfo } from '../../types/api'

interface SystemPromptViewerProps {
  generation: GenerationInfo
}

export function SystemPromptViewer({ generation }: SystemPromptViewerProps) {
  const [expanded, setExpanded] = useState(false)

  return (
    <div className="bg-white rounded-lg p-4 border border-slate-200">
      <div className="flex items-center justify-between mb-3">
        <h4 className="font-semibold text-sm text-gray-700 flex items-center gap-2">
          <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
          </svg>
          Generation
        </h4>
        <button
          onClick={() => setExpanded(!expanded)}
          className="text-xs text-pitch-600 hover:text-pitch-700 font-medium"
        >
          {expanded ? 'Hide prompt' : 'Show prompt'}
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3 text-sm">
        <div className="bg-gray-50 rounded-lg p-2.5">
          <p className="text-xs text-gray-500 mb-0.5">Model</p>
          <p className="font-mono text-gray-800 text-xs">{generation.model}</p>
        </div>
        <div className="bg-gray-50 rounded-lg p-2.5">
          <p className="text-xs text-gray-500 mb-0.5">Temperature</p>
          <p className="font-mono text-gray-800 text-xs">{generation.temperature}</p>
        </div>
        {generation.prompt_tokens && (
          <div className="bg-gray-50 rounded-lg p-2.5">
            <p className="text-xs text-gray-500 mb-0.5">Input tokens</p>
            <p className="font-mono text-gray-800 text-xs">{generation.prompt_tokens}</p>
          </div>
        )}
        {generation.completion_tokens && (
          <div className="bg-gray-50 rounded-lg p-2.5">
            <p className="text-xs text-gray-500 mb-0.5">Output tokens</p>
            <p className="font-mono text-gray-800 text-xs">{generation.completion_tokens}</p>
          </div>
        )}
      </div>

      {expanded && (
        <div className="mt-3 p-3 bg-scoreboard-dark rounded-lg text-xs font-mono max-h-40 overflow-y-auto">
          <pre className="whitespace-pre-wrap text-gray-300">{generation.system_prompt}</pre>
        </div>
      )}
    </div>
  )
}
