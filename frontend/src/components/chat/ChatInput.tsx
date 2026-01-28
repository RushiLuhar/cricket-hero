import { useState, FormEvent } from 'react'
import { PixelButton } from '../ui/PixelButton'

interface ChatInputProps {
  onSend: (message: string) => void
  disabled: boolean
}

export function ChatInput({ onSend, disabled }: ChatInputProps) {
  const [input, setInput] = useState('')

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    const trimmed = input.trim()
    if (trimmed && !disabled) {
      onSend(trimmed)
      setInput('')
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex gap-3">
      <input
        type="text"
        value={input}
        onChange={(e) => setInput(e.target.value)}
        placeholder="Ask about cricket..."
        disabled={disabled}
        className="nes-input flex-1"
      />
      <PixelButton type="submit" disabled={disabled || !input.trim()}>
        Send
      </PixelButton>
    </form>
  )
}
