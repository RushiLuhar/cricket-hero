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
    <div className="space-y-4">
      <form onSubmit={handleSubmit} className="flex gap-3">
        <input
          type="url"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="https://en.wikipedia.org/wiki/..."
          disabled={isLoading}
          className="input-field flex-1 text-sm"
        />
        <PixelButton type="submit" disabled={isLoading || !url.trim()}>
          {isLoading ? (
            <span className="flex items-center gap-2">
              <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              Indexing...
            </span>
          ) : (
            'Index'
          )}
        </PixelButton>
      </form>

      {result && (
        <div
          className={`rounded-lg p-4 ${
            result.success
              ? 'bg-pitch-50 border border-pitch-200 text-pitch-800'
              : 'bg-amber-50 border border-amber-200 text-amber-800'
          }`}
        >
          <div className="flex items-start gap-3">
            {result.success ? (
              <svg className="w-5 h-5 text-pitch-600 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            ) : (
              <svg className="w-5 h-5 text-amber-600 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            )}
            <div className="flex-1">
              <p className="text-sm">{result.message}</p>
              {result.success && (
                <button
                  onClick={handleReset}
                  className="text-sm text-pitch-700 hover:text-pitch-900 underline mt-2"
                >
                  Index another page
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700">
          <div className="flex items-start gap-3">
            <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <p className="text-sm">{error}</p>
          </div>
        </div>
      )}
    </div>
  )
}
