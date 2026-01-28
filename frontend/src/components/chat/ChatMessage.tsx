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
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'} mb-4`}>
      <div
        className={`max-w-[80%] ${
          isUser ? 'message-user' : 'message-assistant'
        } border-4 border-black p-4`}
        style={{ boxShadow: '4px 4px 0px 0px rgba(0,0,0,1)' }}
      >
        {/* Avatar */}
        <div className="flex items-start gap-3">
          <div
            className={`w-8 h-8 flex-shrink-0 border-2 border-black ${
              isUser ? 'bg-white' : 'bg-ball-red'
            } rounded-full flex items-center justify-center`}
          >
            {isUser ? (
              <span className="text-xs">You</span>
            ) : (
              <span className="text-white text-xs">CH</span>
            )}
          </div>

          <div className="flex-1 min-w-0">
            {/* Message content */}
            <p className="whitespace-pre-wrap break-words">{message.content}</p>

            {/* Sources */}
            {message.sources && message.sources.length > 0 && (
              <div className="mt-3 pt-3 border-t-2 border-black border-dashed">
                <p className="text-xs font-bold mb-2">Sources:</p>
                <div className="flex flex-wrap gap-2">
                  {message.sources.map((source, idx) => (
                    <SourceCitation key={idx} source={source} />
                  ))}
                </div>
              </div>
            )}

            {/* Debug info */}
            {showDebug && message.debug && (
              <div className="mt-3">
                <DebugPanel debug={message.debug} />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
