import React from 'react'
import { Header } from './Header'
import { Footer } from './Footer'

interface LayoutProps {
  children: React.ReactNode
  onToggleIndex: () => void
  showIndex: boolean
}

export function Layout({ children, onToggleIndex, showIndex }: LayoutProps) {
  return (
    <div className="h-screen flex flex-col overflow-hidden">
      <Header onToggleIndex={onToggleIndex} showIndex={showIndex} />
      <main className="flex-1 max-w-6xl w-full mx-auto p-4 overflow-hidden">
        {children}
      </main>
      <Footer />
    </div>
  )
}
