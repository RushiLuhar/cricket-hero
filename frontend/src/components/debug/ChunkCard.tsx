import type { RetrievedChunk } from '../../types/api'

interface ChunkCardProps {
  chunk: RetrievedChunk
  index: number
}

export function ChunkCard({ chunk, index }: ChunkCardProps) {
  const scorePercent = Math.round(chunk.similarity_score * 100)

  return (
    <div className="chunk-card">
      <div className="flex items-center justify-between mb-2">
        <span className="font-semibold text-gray-700 text-xs">Chunk #{index + 1}</span>
        <span className="text-xs bg-pitch-100 text-pitch-700 px-2 py-0.5 rounded-full font-medium">
          {scorePercent}% match
        </span>
      </div>
      <p className="text-xs text-gray-500 mb-2">
        From: <span className="text-gray-700">{chunk.page_title}</span>
      </p>
      <p className="text-xs text-gray-600 line-clamp-3 leading-relaxed">{chunk.content}</p>
    </div>
  )
}
