import type { ReactNode } from 'react'

interface GlassCardProps {
  children: ReactNode
  className?: string
  hover?: boolean
}

/**
 * GlassCard
 * Reusable frosted-glass container that implements:
 * - backdrop-filter: blur(14px)
 * - light rgba background
 * - soft border and shadow
 * - optional hover elevation
 */
export function GlassCard({ children, className = '', hover = true }: GlassCardProps) {
  return (
    <div
      className={`glass-card ${hover ? 'glass-card-hover' : ''} ${className}`.trim()}
    >
      {children}
    </div>
  )
}

