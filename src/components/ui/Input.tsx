'use client'

import { InputHTMLAttributes, ReactNode, forwardRef, useId } from 'react'
import { AlertCircle } from 'lucide-react'
import { cn } from '@/lib/utils'

export const fieldBase =
  'w-full rounded-xl border bg-white text-[15px] text-ink-900 placeholder:text-ink-900/35 sm:text-sm ' +
  'transition-[border-color,box-shadow] duration-150 focus:outline-none ' +
  'disabled:cursor-not-allowed disabled:bg-surface-muted disabled:text-ink-900/50'

export const fieldState = (error?: boolean) =>
  error
    ? 'border-danger-500/60 focus:border-danger-500 focus:ring-4 focus:ring-danger-500/10'
    : 'border-ink-900/[0.12] hover:border-ink-900/25 focus:border-ink-900/60 focus:ring-4 focus:ring-brand-500/15'

export function FieldLabel({ htmlFor, children, optional }: { htmlFor?: string; children: ReactNode; optional?: boolean }) {
  return (
    <label htmlFor={htmlFor} className="flex items-baseline justify-between text-[13px] font-medium text-ink-900">
      <span>{children}</span>
      {optional && <span className="text-xs font-normal text-ink-900/40">Facultatif</span>}
    </label>
  )
}

export function FieldMessage({ id, error, hint }: { id: string; error?: string; hint?: ReactNode }) {
  if (error) {
    return (
      <p id={id} className="flex items-start gap-1.5 text-[13px] text-danger-700" role="alert">
        <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />
        {error}
      </p>
    )
  }
  if (hint) {
    return (
      <p id={id} className="text-[13px] leading-snug text-ink-900/50">
        {hint}
      </p>
    )
  }
  return null
}

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
  hint?: ReactNode
  optional?: boolean
  /** Icône ou élément affiché à gauche du champ */
  leading?: ReactNode
  /** Élément affiché à droite du champ (statut, bouton) */
  trailing?: ReactNode
  containerClassName?: string
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, containerClassName, label, error, hint, optional, leading, trailing, id, ...props }, ref) => {
    const autoId = useId()
    const fieldId = id || autoId
    const messageId = `${fieldId}-message`

    return (
      <div className={cn('flex flex-col gap-1.5', containerClassName)}>
        {label && (
          <FieldLabel htmlFor={fieldId} optional={optional}>
            {label}
          </FieldLabel>
        )}
        <div className="relative">
          {leading && (
            <span className="pointer-events-none absolute inset-y-0 left-0 flex w-11 items-center justify-center text-ink-900/35">
              {leading}
            </span>
          )}
          <input
            ref={ref}
            id={fieldId}
            aria-invalid={error ? true : undefined}
            aria-describedby={error || hint ? messageId : undefined}
            className={cn(fieldBase, fieldState(!!error), 'h-12 px-4', leading && 'pl-11', trailing && 'pr-11', className)}
            {...props}
          />
          {trailing && <span className="absolute inset-y-0 right-0 flex w-11 items-center justify-center">{trailing}</span>}
        </div>
        <FieldMessage id={messageId} error={error} hint={hint} />
      </div>
    )
  }
)
Input.displayName = 'Input'
