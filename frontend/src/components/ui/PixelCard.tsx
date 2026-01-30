import React from 'react'

interface CardProps {
  children: React.ReactNode
  title?: string
  className?: string
}

export function PixelCard({
  children,
  title,
  className = '',
}: CardProps) {
  return (
    <div className={`broadcast-card flex flex-col ${className}`}>
      {title && (
        <div className="px-5 py-4 border-b border-gray-100 flex-shrink-0">
          <h3 className="font-display text-lg text-gray-900">{title}</h3>
        </div>
      )}
      <div className={`${title ? 'p-5' : ''} flex-1 overflow-hidden flex flex-col min-h-0`}>
        {children}
      </div>
    </div>
  )
}
