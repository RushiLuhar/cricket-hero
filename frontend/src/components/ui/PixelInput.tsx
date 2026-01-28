import React from 'react'

interface PixelInputProps {
  value: string
  onChange: (value: string) => void
  placeholder?: string
  disabled?: boolean
  className?: string
}

export function PixelInput({
  value,
  onChange,
  placeholder = '',
  disabled = false,
  className = '',
}: PixelInputProps) {
  return (
    <input
      type="text"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      disabled={disabled}
      className={`nes-input ${className}`}
    />
  )
}
