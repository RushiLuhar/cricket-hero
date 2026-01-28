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
        <span className="font-bold text-xs">Chunk #{index + 1}</span>
        <span className="text-xs bg-cricket-green px-2 py-0.5 border border-black">
          {scorePercent}% match
        </span>
      </div>
      <p className="text-xs text-gray-600 mb-1">
        From: {chunk.page_title}
      </p>
      <p className="text-xs line-clamp-3">{chunk.content}</p>
    </div>
  )
}
