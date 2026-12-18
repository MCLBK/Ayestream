import { HTMLAttributes } from 'react'
import { cn } from '@/lib/utils'

type Variant = 'brand' | 'dark' | 'muted' | 'outline' | 'success' | 'warn' | 'danger' | 'info'

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: Variant
  /** Affiche un point de statut à gauche du libellé */
  dot?: boolean
}

const styles: Record<Variant, string> = {
  brand: 'bg-brand-50 text-brand-700 ring-brand-500/20',
  success: 'bg-brand-50 text-brand-700 ring-brand-500/20',
  dark: 'bg-ink-900 text-white ring-transparent',
  muted: 'bg-ink-900/[0.05] text-ink-900/70 ring-transparent',
  outline: 'bg-white text-ink-900/70 ring-ink-900/12',
  warn: 'bg-warn-50 text-warn-700 ring-warn-500/20',
  danger: 'bg-danger-50 text-danger-700 ring-danger-500/15',
  info: 'bg-info-50 text-info-700 ring-info-500/15',
}

const dots: Record<Variant, string> = {
  brand: 'bg-brand-500',
  success: 'bg-brand-500',
  dark: 'bg-brand-500',
  muted: 'bg-ink-900/40',
  outline: 'bg-ink-900/40',
  warn: 'bg-warn-500',
  danger: 'bg-danger-500',
  info: 'bg-info-500',
}

export function Badge({ className, variant = 'muted', dot, children, ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 whitespace-nowrap rounded-md px-2 py-0.5 text-xs font-medium ring-1 ring-inset',
        styles[variant],
        className
      )}
      {...props}
    >
      {dot && <span className={cn('h-1.5 w-1.5 shrink-0 rounded-full', dots[variant])} aria-hidden />}
      {children}
    </span>
  )
}
