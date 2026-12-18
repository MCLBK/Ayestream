import { cn } from '@/lib/utils'

interface SectionHeadingProps {
  eyebrow?: string
  title: React.ReactNode
  description?: React.ReactNode
  align?: 'left' | 'center'
  tone?: 'light' | 'dark'
  className?: string
  as?: 'h1' | 'h2'
}

/** Sur-titre discret : situe la section, sans décor. */
export function Eyebrow({ children, tone = 'light' }: { children: React.ReactNode; tone?: 'light' | 'dark' }) {
  return (
    <p className={cn('text-[13px] font-medium', tone === 'dark' ? 'text-white/50' : 'text-ink-900/50')}>
      {children}
    </p>
  )
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = 'left',
  tone = 'light',
  className,
  as: Tag = 'h2',
}: SectionHeadingProps) {
  return (
    <div className={cn(align === 'center' && 'mx-auto max-w-2xl text-center', className)}>
      {eyebrow && (
        <Eyebrow tone={tone}>
          {eyebrow}
        </Eyebrow>
      )}
      <Tag
        className={cn(
          'font-display text-title font-semibold',
          eyebrow && 'mt-3',
          tone === 'dark' ? 'text-white' : 'text-ink-900'
        )}
      >
        {title}
      </Tag>
      {description && (
        <p
          className={cn(
            'mt-4 max-w-xl text-base leading-relaxed',
            align === 'center' && 'mx-auto',
            tone === 'dark' ? 'text-white/60' : 'text-ink-900/60'
          )}
        >
          {description}
        </p>
      )}
    </div>
  )
}
