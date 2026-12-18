import type { LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  className,
}: {
  icon: LucideIcon
  title: string
  description?: React.ReactNode
  action?: React.ReactNode
  className?: string
}) {
  return (
    <div className={cn('flex flex-col items-center px-6 py-16 text-center', className)}>
      <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-ink-900/[0.08] bg-white text-ink-900/40 shadow-xs">
        <Icon className="h-5 w-5" aria-hidden />
      </span>
      <p className="mt-4 text-[15px] font-semibold text-ink-900">{title}</p>
      {description && <p className="mt-1 max-w-sm text-sm leading-relaxed text-ink-900/55">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}
