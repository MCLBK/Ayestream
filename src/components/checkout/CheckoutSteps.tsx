import { Check } from 'lucide-react'
import { cn } from '@/lib/utils'

const STEPS = ['Vos informations', 'Paiement FedaPay', 'Accès']

/** Indicateur de progression du tunnel : étape courante = index (0..2) */
export function CheckoutSteps({ current, className }: { current: number; className?: string }) {
  return (
    <ol className={cn('flex items-center gap-2 sm:gap-3', className)} aria-label="Étapes de la commande">
      {STEPS.map((label, i) => {
        const done = i < current
        const active = i === current
        return (
          <li key={label} className="flex min-w-0 items-center gap-2 sm:gap-3" aria-current={active ? 'step' : undefined}>
            <span
              className={cn(
                'flex h-6 w-6 shrink-0 items-center justify-center rounded-full font-mono text-[11px] font-medium',
                done && 'bg-brand-500 text-brand-fg',
                active && 'bg-ink-900 text-white',
                !done && !active && 'border border-ink-900/15 text-ink-900/40'
              )}
            >
              {done ? <Check className="h-3.5 w-3.5" aria-hidden /> : i + 1}
            </span>
            <span
              className={cn(
                'truncate text-[13px] font-medium',
                active ? 'text-ink-900' : 'text-ink-900/45',
                !active && 'hidden sm:inline'
              )}
            >
              {label}
            </span>
            {i < STEPS.length - 1 && <span className="h-px w-5 shrink-0 bg-ink-900/15 sm:w-10" aria-hidden />}
          </li>
        )
      })}
    </ol>
  )
}
