'use client'

import { TextareaHTMLAttributes, forwardRef, useId } from 'react'
import { cn } from '@/lib/utils'
import { FieldLabel, FieldMessage, fieldBase, fieldState } from './Input'

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string
  error?: string
  hint?: string
  optional?: boolean
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, label, error, hint, optional, id, ...props }, ref) => {
    const autoId = useId()
    const fieldId = id || autoId
    const messageId = `${fieldId}-message`

    return (
      <div className="flex flex-col gap-1.5">
        {label && (
          <FieldLabel htmlFor={fieldId} optional={optional}>
            {label}
          </FieldLabel>
        )}
        <textarea
          ref={ref}
          id={fieldId}
          aria-invalid={error ? true : undefined}
          aria-describedby={error || hint ? messageId : undefined}
          className={cn(fieldBase, fieldState(!!error), 'min-h-[112px] px-4 py-3 leading-relaxed', className)}
          {...props}
        />
        <FieldMessage id={messageId} error={error} hint={hint} />
      </div>
    )
  }
)
Textarea.displayName = 'Textarea'
