import React from 'react'

interface PixelButtonProps {
  children: React.ReactNode
  onClick?: () => void
  type?: 'button' | 'submit'
  variant?: 'primary' | 'error' | 'warning' | 'success'
  disabled?: boolean
  className?: string
}

export function PixelButton({
  children,
  onClick,
  type = 'button',
  variant = 'primary',
  disabled = false,
  className = '',
}: PixelButtonProps) {
  const variantClass = {
    primary: 'is-primary',
    error: 'is-error',
    warning: 'is-warning',
    success: 'is-success',
  }[variant]

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`nes-btn ${variantClass} ${className} ${
        disabled ? 'is-disabled' : ''
      }`}
    >
      {children}
    </button>
  )
}
