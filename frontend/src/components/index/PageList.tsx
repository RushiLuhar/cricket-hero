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
      <div className="text-center py-10">
        <div className="w-12 h-12 mx-auto mb-4 rounded-full bg-gray-100 flex items-center justify-center">
          <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
          </svg>
        </div>
        <p className="text-gray-500 font-medium">No pages indexed yet</p>
        <p className="text-gray-400 text-sm mt-1">
          Add a Wikipedia article above to get started
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {pages.map((page) => (
        <div
          key={page.page_id}
          className="group flex items-center justify-between p-4 rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors"
        >
          <div className="flex-1 min-w-0 mr-4">
            <a
              href={page.url}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-gray-900 hover:text-pitch-700 truncate block transition-colors"
            >
              {page.title}
            </a>
            <div className="flex items-center gap-3 mt-1.5 text-xs text-gray-500">
              <span className="flex items-center gap-1">
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                </svg>
                {page.num_chunks} chunks
              </span>
              <span className="flex items-center gap-1">
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                {new Date(page.indexed_at).toLocaleDateString()}
              </span>
            </div>
          </div>
          <PixelButton
            variant="danger"
            onClick={() => onDelete(page.page_id)}
            disabled={isDeleting}
            className="opacity-0 group-hover:opacity-100 transition-opacity"
          >
            Delete
          </PixelButton>
        </div>
      ))}
    </div>
  )
}
