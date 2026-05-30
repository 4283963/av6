import { type ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface BorderBoxProps {
  title: string
  children: ReactNode
  className?: string
}

export default function BorderBox({ title, children, className }: BorderBoxProps) {
  return (
    <div className={cn('cyber-card-glow flex flex-col', className)}>
      <div className="relative flex items-center gap-2 px-3 py-2 border-b border-cyber-border">
        <span className="cyber-dot bg-cyber-blue shadow-[0_0_6px_#00d4ff]" />
        <span className="cyber-title text-xs">{title}</span>
        <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-cyber-blue/40 to-transparent" />
      </div>
      <div className="flex-1 overflow-hidden p-2">
        {children}
      </div>
    </div>
  )
}
