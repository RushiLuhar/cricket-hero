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
    <PixelCard title="Wikipedia Index">
      <IndexForm
        onSubmit={handleIndex}
        isLoading={isIndexing}
        result={indexResult}
        error={indexError}
        onReset={resetIndex}
      />

      <div className="border-t-4 border-black pt-4 mt-4">
        <h3 className="font-bold text-sm mb-3">
          Indexed Pages ({totalPages})
        </h3>

        {isLoading ? (
          <div className="text-center py-4">
            <p className="text-sm animate-pixel-pulse">Loading pages...</p>
          </div>
        ) : (
          <PageList
            pages={pages}
            onDelete={deletePage}
            isDeleting={isDeleting}
          />
        )}
      </div>
    </PixelCard>
  )
}
