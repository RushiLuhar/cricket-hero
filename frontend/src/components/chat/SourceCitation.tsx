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
      className="source-chip hover:bg-yellow-200 transition-colors"
      title={`${source.page_title} - ${scorePercent}% match`}
    >
      <span className="truncate max-w-[150px]">{source.page_title}</span>
      <span className="ml-1 text-gray-600">({scorePercent}%)</span>
    </a>
  )
}
