import { PixelCard } from '../ui/PixelCard'
import { IndexForm } from './IndexForm'
import { PageList } from './PageList'
import { useIndexedPages } from '../../hooks/useIndexedPages'

export function IndexManager() {
  const {
    pages,
    totalPages,
    isLoading,
    indexPage,
    isIndexing,
    indexError,
    indexResult,
    resetIndex,
    deletePage,
    isDeleting,
  } = useIndexedPages()

  const handleIndex = (url: string) => {
    indexPage({ url })
  }

  return (
    <PixelCard title="Wikipedia Index" className="h-full">
      <div className="flex-shrink-0">
        <IndexForm
          onSubmit={handleIndex}
          isLoading={isIndexing}
          result={indexResult}
          error={indexError}
          onReset={resetIndex}
        />
      </div>

      <div className="border-t border-gray-100 pt-5 mt-5 flex-1 flex flex-col overflow-hidden min-h-0">
        <div className="flex items-center justify-between mb-4 flex-shrink-0">
          <h3 className="font-semibold text-gray-900">
            Indexed Pages
          </h3>
          <span className="text-sm text-gray-500 bg-gray-100 px-2.5 py-1 rounded-full">
            {totalPages}
          </span>
        </div>

        {isLoading ? (
          <div className="text-center py-8">
            <div className="inline-flex items-center gap-2 text-gray-500">
              <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              <span className="text-sm">Loading pages...</span>
            </div>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto">
            <PageList
              pages={pages}
              onDelete={deletePage}
              isDeleting={isDeleting}
            />
          </div>
        )}
      </div>
    </PixelCard>
  )
}
