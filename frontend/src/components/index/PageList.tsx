import type { PageInfo } from '../../types/api'
import { PixelButton } from '../ui/PixelButton'

interface PageListProps {
  pages: PageInfo[]
  onDelete: (pageId: string) => void
  isDeleting: boolean
}

export function PageList({ pages, onDelete, isDeleting }: PageListProps) {
  if (pages.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        <p className="text-sm">No pages indexed yet.</p>
        <p className="text-xs mt-1">
          Add a Wikipedia article above to get started!
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-2">
      {pages.map((page) => (
        <div
          key={page.page_id}
          className="flex items-center justify-between p-3 bg-white border-2 border-black"
        >
          <div className="flex-1 min-w-0 mr-3">
            <a
              href={page.url}
              target="_blank"
              rel="noopener noreferrer"
              className="font-bold text-sm hover:text-nes-blue truncate block"
            >
              {page.title}
            </a>
            <p className="text-xs text-gray-500">
              {page.num_chunks} chunks | Indexed:{' '}
              {new Date(page.indexed_at).toLocaleDateString()}
            </p>
          </div>
          <PixelButton
            variant="error"
            onClick={() => onDelete(page.page_id)}
            disabled={isDeleting}
            className="text-xs"
          >
            Delete
          </PixelButton>
        </div>
      ))}
    </div>
  )
}
