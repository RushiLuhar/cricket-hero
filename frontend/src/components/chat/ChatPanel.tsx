import { useRef, useEffect } from 'react'
import type { ChatMessage as ChatMessageType } from '../../types/api'
import { ChatMessage } from './ChatMessage'
import { ChatInput } from './ChatInput'
import { LoadingSpinner } from '../ui/LoadingSpinner'
import { Toggle } from '../ui/Toggle'

interface ChatPanelProps {
  messages: ChatMessageType[]
  onSend: (message: string) => void
  isLoading: boolean
  error?: string
  debugMode: boolean
  onToggleDebug: (enabled: boolean) => void
}

export function ChatPanel({
  messages,
  onSend,
  isLoading,
  error,
  debugMode,
  onToggleDebug,
}: ChatPanelProps) {
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  return (
    <div className="broadcast-card h-full flex flex-col overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
        <div className="flex items-center gap-3">
          <div className="w-2 h-2 rounded-full bg-pitch-500 animate-pulse" />
          <h2 className="font-display text-lg text-gray-900">Chat</h2>
        </div>
        <Toggle
          checked={debugMode}
          onChange={onToggleDebug}
          label="Debug Mode"
        />
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-5 space-y-4 min-h-[450px] bg-gradient-to-b from-gray-50/50 to-white">
        {messages.length === 0 ? (
          <div className="h-full flex items-center justify-center">
            <div className="text-center max-w-sm">
              {/* Empty state illustration */}
              <div className="relative w-20 h-20 mx-auto mb-6">
                <div className="absolute inset-0 rounded-full bg-pitch-100 animate-pulse-slow" />
                <div className="absolute inset-2 rounded-full bg-pitch-500 flex items-center justify-center">
                  <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
              </div>
              <h3 className="font-display text-xl text-gray-900 mb-2">
                No messages yet!
              </h3>
              <p className="text-gray-500 leading-relaxed">
                Ask me anything about cricket - players, matches, records, history, or rules.
              </p>
            </div>
          </div>
        ) : (
          <>
            {messages.map((msg) => (
              <ChatMessage
                key={msg.id}
                message={msg}
                showDebug={debugMode}
              />
            ))}
          </>
        )}

        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-white rounded-2xl px-5 py-4 shadow-card border border-gray-100">
              <LoadingSpinner />
            </div>
          </div>
        )}

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-red-700">
            <div className="flex items-start gap-3">
              <svg className="w-5 h-5 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <p className="text-sm">{error}</p>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="p-5 border-t border-gray-100 bg-white">
        <ChatInput onSend={onSend} disabled={isLoading} />
      </div>
    </div>
  )
}
