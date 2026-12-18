import { cn } from '@/lib/utils'

interface SectionHeadingProps {
  /** Repère éditorial (ex : "01") — affiché en mono */
  index?: string
  eyebrow?: string
  title: React.ReactNode
  description?: React.ReactNode
  align?: 'left' | 'center'
  tone?: 'light' | 'dark'
  className?: string
  as?: 'h1' | 'h2'
}

export function Eyebrow({ index, children, tone = 'light' }: { index?: string; children: React.ReactNode; tone?: 'light' | 'dark' }) {
  return (
    <p
      className={cn(
        'flex items-center gap-2.5 font-mono text-micro uppercase',
        tone === 'dark' ? 'text-white/50' : 'text-ink-900/50'
      )}
    >
      <span className="h-1.5 w-1.5 rounded-[2px] bg-brand-500" aria-hidden />
      {index && <span className={tone === 'dark' ? 'text-white/80' : 'text-ink-900'}>{index}</span>}
      {index && <span aria-hidden>—</span>}
      <span>{children}</span>
    </p>
  )
}

export function SectionHeading({
  index,
  eyebrow,
  title,
  description,
  align = 'left',
  tone = 'light',
  className,
  as: Tag = 'h2',
}: SectionHeadingProps) {
  return (
    <div className={cn(align === 'center' && 'mx-auto max-w-2xl text-center [&>p:first-child]:justify-center', className)}>
      {eyebrow && (
        <Eyebrow index={index} tone={tone}>
          {eyebrow}
        </Eyebrow>
      )}
      <Tag
        className={cn(
          'font-display text-title font-semibold',
          eyebrow && 'mt-4',
          tone === 'dark' ? 'text-white' : 'text-ink-900'
        )}
      >
        {title}
      </Tag>
      {description && (
        <p
          className={cn(
            'mt-4 max-w-xl text-base leading-relaxed sm:text-[17px]',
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
