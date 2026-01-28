import { useState, useCallback } from 'react'
import { useMutation } from '@tanstack/react-query'
import { sendChatMessage } from '../api/client'
import type { ChatMessage, ChatResponse } from '../types/api'

function generateId(): string {
  return Math.random().toString(36).substring(2, 9)
}

export function useChat(debugMode: boolean) {
  const [messages, setMessages] = useState<ChatMessage[]>([])

  const mutation = useMutation({
    mutationFn: sendChatMessage,
    onSuccess: (response: ChatResponse) => {
      const assistantMessage: ChatMessage = {
        id: generateId(),
        role: 'assistant',
        content: response.answer,
        sources: response.sources,
        debug: response.debug,
        timestamp: new Date(),
      }
      setMessages((prev) => [...prev, assistantMessage])
    },
  })

  const sendMessage = useCallback(
    (question: string) => {
      // Add user message
      const userMessage: ChatMessage = {
        id: generateId(),
        role: 'user',
        content: question,
        timestamp: new Date(),
      }
      setMessages((prev) => [...prev, userMessage])

      // Send to API
      mutation.mutate({
        question,
        include_debug: debugMode,
      })
    },
    [mutation, debugMode]
  )

  const clearMessages = useCallback(() => {
    setMessages([])
  }, [])

  return {
    messages,
    sendMessage,
    clearMessages,
    isLoading: mutation.isPending,
    error: mutation.error?.message,
  }
}
