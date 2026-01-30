import { useState } from 'react'
import { Layout } from './components/layout/Layout'
import { ChatPanel } from './components/chat/ChatPanel'
import { IndexManager } from './components/index/IndexManager'
import { useChat } from './hooks/useChat'
import { useDebugMode } from './hooks/useDebugMode'

function App() {
  const [showIndex, setShowIndex] = useState(false)
  const { debugMode, setDebugMode } = useDebugMode()
  const { messages, sendMessage, isLoading, error } = useChat(debugMode)

  return (
    <Layout onToggleIndex={() => setShowIndex(!showIndex)} showIndex={showIndex}>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 h-full min-h-0">
        {/* Chat Panel - takes 2/3 on large screens */}
        <div className={`${showIndex ? 'lg:col-span-2' : 'lg:col-span-3'} h-full overflow-hidden`}>
          <ChatPanel
            messages={messages}
            onSend={sendMessage}
            isLoading={isLoading}
            error={error}
            debugMode={debugMode}
            onToggleDebug={setDebugMode}
          />
        </div>

        {/* Index Manager - shows on right when visible */}
        {showIndex && (
          <div className="lg:col-span-1 h-full overflow-hidden">
            <IndexManager />
          </div>
        )}
      </div>
    </Layout>
  )
}

export default App
