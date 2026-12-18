'use client'

import { SelectHTMLAttributes, forwardRef, useId } from 'react'
import { ChevronDown } from 'lucide-react'
import { cn } from '@/lib/utils'
import { FieldLabel, FieldMessage, fieldBase, fieldState } from './Input'

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string
  error?: string
  hint?: string
  containerClassName?: string
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ className, containerClassName, label, error, hint, id, children, ...props }, ref) => {
    const autoId = useId()
    const fieldId = id || autoId
    const messageId = `${fieldId}-message`

    return (
      <div className={cn('flex flex-col gap-1.5', containerClassName)}>
        {label && <FieldLabel htmlFor={fieldId}>{label}</FieldLabel>}
        <div className="relative">
          <select
            ref={ref}
            id={fieldId}
            aria-invalid={error ? true : undefined}
            aria-describedby={error || hint ? messageId : undefined}
            className={cn(fieldBase, fieldState(!!error), 'h-12 cursor-pointer appearance-none pl-4 pr-10', className)}
            {...props}
          >
            {children}
          </select>
          <ChevronDown
            className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-900/40"
            aria-hidden
          />
        </div>
        <FieldMessage id={messageId} error={error} hint={hint} />
      </div>
    )
  }
)
Select.displayName = 'Select'
