import { useState, FormEvent } from 'react'
import { PixelButton } from '../ui/PixelButton'
import type { IndexResponse } from '../../types/api'

interface IndexFormProps {
  onSubmit: (url: string) => void
  isLoading: boolean
  result?: IndexResponse
  error?: string
  onReset: () => void
}

export function IndexForm({
  onSubmit,
  isLoading,
  result,
  error,
  onReset,
}: IndexFormProps) {
  const [url, setUrl] = useState('')

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    const trimmed = url.trim()
    if (trimmed && !isLoading) {
      onSubmit(trimmed)
    }
  }

  const handleReset = () => {
    setUrl('')
    onReset()
  }

  return (
    <div className="mb-4">
      <form onSubmit={handleSubmit} className="flex gap-3 mb-3">
        <input
          type="url"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="https://en.wikipedia.org/wiki/..."
          disabled={isLoading}
          className="nes-input flex-1 text-sm"
        />
        <PixelButton type="submit" disabled={isLoading || !url.trim()}>
          {isLoading ? 'Indexing...' : 'Index'}
        </PixelButton>
      </form>

      {result && (
        <div
          className={`nes-container ${
            result.success ? 'is-success' : 'is-warning'
          } text-sm`}
        >
          <p>{result.message}</p>
          {result.success && (
            <button
              onClick={handleReset}
              className="text-xs underline mt-2"
            >
              Index another page
            </button>
          )}
        </div>
      )}

      {error && (
        <div className="nes-container is-error text-sm">
          <p>Error: {error}</p>
        </div>
      )}
    </div>
  )
}
