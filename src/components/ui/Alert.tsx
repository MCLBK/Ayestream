import { AlertCircle, CheckCircle2, Info, AlertTriangle } from 'lucide-react'
import { cn } from '@/lib/utils'

type Tone = 'error' | 'success' | 'info' | 'warn'

const tones: Record<Tone, { box: string; icon: typeof Info }> = {
  error: { box: 'border-danger-500/20 bg-danger-50 text-danger-700', icon: AlertCircle },
  success: { box: 'border-brand-500/25 bg-brand-50 text-brand-700', icon: CheckCircle2 },
  info: { box: 'border-ink-900/10 bg-surface-muted text-ink-900/75', icon: Info },
  warn: { box: 'border-warn-500/25 bg-warn-50 text-warn-700', icon: AlertTriangle },
}

export function Alert({
  tone = 'info',
  title,
  children,
  className,
}: {
  tone?: Tone
  title?: React.ReactNode
  children?: React.ReactNode
  className?: string
}) {
  const { box, icon: Icon } = tones[tone]
  return (
    <div
      role={tone === 'error' ? 'alert' : 'status'}
      className={cn('flex items-start gap-3 rounded-xl border px-4 py-3 text-sm', box, className)}
    >
      <Icon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
      <div className="min-w-0 leading-relaxed">
        {title && <p className="font-medium">{title}</p>}
        {children && <div className={cn(title && 'mt-0.5 opacity-90')}>{children}</div>}
      </div>
    </div>
  )
}
