import Link from 'next/link'
import type { LucideIcon } from 'lucide-react'
import { ArrowUpRight } from 'lucide-react'
import { cn } from '@/lib/utils'

/**
 * Indicateur clé. `tone` signale un état qui demande de l'attention
 * (ex : commandes à traiter, stock bas) ; `href` rend la carte cliquable
 * vers la vue détaillée correspondante.
 */
export function StatCard({
  label,
  value,
  icon: Icon,
  hint,
  tone = 'default',
  href,
  trend,
}: {
  label: string
  value: string
  icon: LucideIcon
  hint?: string
  tone?: 'default' | 'attention' | 'positive'
  href?: string
  /** Compat : ancien libellé de tendance */
  trend?: string
}) {
  const body = (
    <>
      <div className="flex items-center justify-between">
        <p className="text-[13px] font-medium text-ink-900/55">{label}</p>
        <span
          className={cn(
            'flex h-8 w-8 items-center justify-center rounded-lg',
            tone === 'attention' && 'bg-warn-50 text-warn-700',
            tone === 'positive' && 'bg-brand-50 text-brand-700',
            tone === 'default' && 'bg-ink-900/[0.05] text-ink-900/60'
          )}
        >
          <Icon className="h-4 w-4" aria-hidden />
        </span>
      </div>
      <p className="mt-3 font-display text-[26px] font-semibold tabular leading-none tracking-tight text-ink-900">{value}</p>
      {(hint || trend) && <p className="mt-2 text-xs text-ink-900/45">{hint || trend}</p>}
      {href && (
        <ArrowUpRight
          className="absolute bottom-4 right-4 h-4 w-4 text-ink-900/25 transition-colors group-hover:text-ink-900"
          aria-hidden
        />
      )}
    </>
  )

  const cls = cn(
    'group relative block rounded-2xl border bg-white p-5 shadow-xs transition-[border-color,box-shadow]',
    tone === 'attention' ? 'border-warn-500/30' : 'border-ink-900/[0.07]',
    href && 'hover:border-ink-900/20 hover:shadow-soft'
  )

  return href ? (
    <Link href={href} className={cls}>
      {body}
    </Link>
  ) : (
    <div className={cls}>{body}</div>
  )
}
