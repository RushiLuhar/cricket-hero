import { useRef, useEffect } from 'react'
import type { ChatMessage as ChatMessageType } from '../../types/api'
import { ChatMessage } from './ChatMessage'
import { ChatInput } from './ChatInput'
import { LoadingSpinner } from '../ui/LoadingSpinner'
import { Toggle } from '../ui/Toggle'
import { PixelCard } from '../ui/PixelCard'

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
    <PixelCard className="h-full flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between mb-4 pb-3 border-b-4 border-black">
        <h2 className="font-pixel-heading text-sm">Chat</h2>
        <Toggle
          checked={debugMode}
          onChange={onToggleDebug}
          label="Debug Mode"
        />
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto min-h-[400px] mb-4">
        {messages.length === 0 ? (
          <div className="h-full flex items-center justify-center text-gray-500">
            <div className="text-center">
              <div className="w-16 h-16 mx-auto mb-4 bg-cricket-green rounded-full border-4 border-black flex items-center justify-center">
                <span className="text-2xl">?</span>
              </div>
              <p className="font-pixel-heading text-xs mb-2">No messages yet!</p>
              <p className="text-sm">Ask me anything about cricket.</p>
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
          <div className="flex justify-start mb-4">
            <div className="bg-gray-100 border-4 border-black p-4" style={{ boxShadow: '4px 4px 0px 0px rgba(0,0,0,1)' }}>
              <LoadingSpinner />
            </div>
          </div>
        )}

        {error && (
          <div className="nes-container is-error mb-4">
            <p className="text-sm">Error: {error}</p>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="pt-3 border-t-4 border-black">
        <ChatInput onSend={onSend} disabled={isLoading} />
      </div>
    </PixelCard>
  )
}
