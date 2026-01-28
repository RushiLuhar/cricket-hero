import { useState, useCallback } from 'react'

export function useDebugMode() {
  const [debugMode, setDebugMode] = useState(false)

  const toggleDebugMode = useCallback(() => {
    setDebugMode((prev) => !prev)
  }, [])

  return {
    debugMode,
    setDebugMode,
    toggleDebugMode,
  }
}
