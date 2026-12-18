import { cn, discountPercent, formatAmount } from '@/lib/utils'

/** Bloc prix unifié : montant en Sora, devise et durée en retrait, prix barré optionnel */
export function Price({
  price,
  compareAt,
  duration,
  size = 'md',
  tone = 'light',
  className,
}: {
  price: number
  compareAt?: number | null
  duration?: string | null
  size?: 'sm' | 'md' | 'lg'
  tone?: 'light' | 'dark'
  className?: string
}) {
  const discount = discountPercent(price, compareAt)
  const dark = tone === 'dark'

  return (
    <div className={cn('min-w-0', className)}>
      {discount !== null && (
        <p className="mb-0.5 flex items-center gap-2 text-xs">
          <span className={cn('line-through tabular', dark ? 'text-white/40' : 'text-ink-900/40')}>
            {formatAmount(compareAt!)} FCFA
          </span>
          <span className={cn('rounded px-1 font-mono text-[10px] font-medium', dark ? 'bg-brand-500/20 text-brand-300' : 'bg-brand-50 text-brand-700')}>
            −{discount}%
          </span>
        </p>
      )}
      <p className="flex flex-wrap items-baseline gap-x-1.5">
        <span
          className={cn(
            'font-display font-semibold tabular tracking-tight',
            size === 'sm' && 'text-lg',
            size === 'md' && 'text-[22px]',
            size === 'lg' && 'text-[40px] leading-none',
            dark ? 'text-white' : 'text-ink-900'
          )}
        >
          {formatAmount(price)}
        </span>
        <span className={cn('text-[13px] font-medium', dark ? 'text-white/60' : 'text-ink-900/60')}>FCFA</span>
        {duration && (
          <span className={cn('text-[13px]', dark ? 'text-white/40' : 'text-ink-900/40')}>/ {duration}</span>
        )}
      </p>
    </div>
  )
}
