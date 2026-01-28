import React from 'react'

interface PixelCardProps {
  children: React.ReactNode
  title?: string
  className?: string
  isDark?: boolean
}

export function PixelCard({
  children,
  title,
  className = '',
  isDark = false,
}: PixelCardProps) {
  return (
    <div
      className={`nes-container ${isDark ? 'is-dark' : ''} ${
        title ? 'with-title' : ''
      } ${className}`}
    >
      {title && <p className="title font-pixel-heading text-sm">{title}</p>}
      {children}
    </div>
  )
}
