import type { SourceChunk } from '../../types/api'

interface SourceCitationProps {
  source: SourceChunk
}

export function SourceCitation({ source }: SourceCitationProps) {
  const scorePercent = Math.round(source.similarity_score * 100)

  return (
    <a
      href={source.page_url}
      target="_blank"
      rel="noopener noreferrer"
      className="source-badge group"
      title={`${source.page_title} - ${scorePercent}% match`}
    >
      <svg className="w-3.5 h-3.5 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
      </svg>
      <span className="truncate max-w-[140px]">{source.page_title}</span>
      <span className="text-amber-700/70 text-xs">{scorePercent}%</span>
    </a>
  )
}
