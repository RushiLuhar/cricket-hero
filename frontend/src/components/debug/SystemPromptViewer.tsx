import { useState } from 'react'
import type { GenerationInfo } from '../../types/api'

interface SystemPromptViewerProps {
  generation: GenerationInfo
}

export function SystemPromptViewer({ generation }: SystemPromptViewerProps) {
  const [expanded, setExpanded] = useState(false)

  return (
    <div className="debug-section">
      <div className="flex items-center justify-between mb-2">
        <h4 className="font-bold text-xs">Generation</h4>
        <button
          onClick={() => setExpanded(!expanded)}
          className="text-xs text-nes-blue underline"
        >
          {expanded ? 'Hide prompt' : 'Show prompt'}
        </button>
      </div>

      <div className="space-y-1 text-xs">
        <p>
          <span className="font-bold">Model:</span> {generation.model}
        </p>
        <p>
          <span className="font-bold">Temperature:</span> {generation.temperature}
        </p>
        {generation.prompt_tokens && (
          <p>
            <span className="font-bold">Input tokens:</span> {generation.prompt_tokens}
          </p>
        )}
        {generation.completion_tokens && (
          <p>
            <span className="font-bold">Output tokens:</span> {generation.completion_tokens}
          </p>
        )}
      </div>

      {expanded && (
        <div className="mt-2 p-2 bg-gray-100 border border-black text-xs font-mono max-h-40 overflow-y-auto">
          <pre className="whitespace-pre-wrap">{generation.system_prompt}</pre>
        </div>
      )}
    </div>
  )
}
