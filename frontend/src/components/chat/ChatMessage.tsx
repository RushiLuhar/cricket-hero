import ReactMarkdown from 'react-markdown'
import type { ChatMessage as ChatMessageType } from '../../types/api'
import { SourceCitation } from './SourceCitation'
import { DebugPanel } from '../debug/DebugPanel'

interface ChatMessageProps {
  message: ChatMessageType
  showDebug: boolean
}

export function ChatMessage({ message, showDebug }: ChatMessageProps) {
  const isUser = message.role === 'user'

  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'} animate-slide-in`}>
      <div
        className={`message-bubble ${isUser ? 'message-user' : 'message-assistant'}`}
      >
        {/* Avatar row */}
        <div className="flex items-start gap-3">
          {/* Avatar */}
          <div
            className={`w-8 h-8 flex-shrink-0 rounded-full flex items-center justify-center text-sm font-semibold ${
              isUser
                ? 'bg-pitch-700 text-white'
                : 'bg-scoreboard-amber text-scoreboard-dark'
            }`}
          >
            {isUser ? (
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
              </svg>
            ) : (
              <span className="font-display text-xs">CH</span>
            )}
          </div>

          <div className="flex-1 min-w-0">
            {/* Sender label */}
            <p className={`text-xs font-medium mb-1 ${isUser ? 'text-pitch-200' : 'text-gray-500'}`}>
              {isUser ? 'You' : 'Cricket Hero'}
            </p>

            {/* Message content */}
            {isUser ? (
              <p className="whitespace-pre-wrap break-words leading-relaxed text-white select-text">
                {message.content}
              </p>
            ) : (
              <div className="prose prose-sm max-w-none text-gray-800 prose-headings:font-display prose-headings:text-gray-900 prose-p:leading-relaxed prose-a:text-pitch-600 prose-a:no-underline hover:prose-a:underline prose-strong:text-gray-900 prose-ul:my-2 prose-ol:my-2 prose-li:my-0.5">
                <ReactMarkdown>{message.content}</ReactMarkdown>
              </div>
            )}

            {/* Sources */}
            {message.sources && message.sources.length > 0 && (
              <div className="mt-4 pt-3 border-t border-gray-200">
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
                  Sources
                </p>
                <div className="flex flex-wrap gap-2">
                  {message.sources.map((source, idx) => (
                    <SourceCitation key={idx} source={source} />
                  ))}
                </div>
              </div>
            )}

            {/* Debug info */}
            {showDebug && message.debug && (
              <div className="mt-4">
                <DebugPanel debug={message.debug} />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
