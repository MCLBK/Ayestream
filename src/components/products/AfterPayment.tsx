import { CreditCard, ServerCog, Mail } from 'lucide-react'
import { WhatsAppIcon } from '@/components/icons/WhatsAppIcon'
import { cn } from '@/lib/utils'
import type { ProductType } from '@/types'

/**
 * Ce qui se passe après le paiement, selon le mode de livraison réel
 * du produit. Réutilisé sur la fiche produit et au checkout.
 */
export function AfterPayment({ type, compact, className }: { type: ProductType; compact?: boolean; className?: string }) {
  const steps =
    type === 'automatic'
      ? [
          { icon: CreditCard, title: 'Paiement sur FedaPay', text: 'Mobile Money ou carte bancaire.' },
          { icon: ServerCog, title: 'Confirmation serveur', text: 'FedaPay confirme la transaction à AyeStream.' },
          { icon: Mail, title: 'Identifiants par email', text: 'Envoyés automatiquement, en général en quelques minutes.' },
        ]
      : [
          { icon: CreditCard, title: 'Paiement sur FedaPay', text: 'Mobile Money ou carte bancaire.' },
          { icon: ServerCog, title: 'Confirmation serveur', text: 'FedaPay confirme la transaction à AyeStream.' },
          {
            icon: WhatsAppIcon,
            title: 'Activation sur WhatsApp',
            text: "Un lien pré-rempli apparaît sur la page de confirmation, puis l'équipe active votre accès.",
          },
        ]

  return (
    <ol className={cn('relative', className)}>
      {steps.map((step, i) => (
        <li key={step.title} className={cn('relative flex gap-4', i < steps.length - 1 && (compact ? 'pb-4' : 'pb-6'))}>
          {i < steps.length - 1 && <span className="absolute bottom-0 left-[17px] top-9 w-px bg-ink-900/10" aria-hidden />}
          <span
            className={cn(
              'relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border',
              i === steps.length - 1 ? 'border-ink-900 bg-ink-900 text-white' : 'border-ink-900/10 bg-white text-ink-900/70'
            )}
          >
            <step.icon className="h-4 w-4" aria-hidden />
          </span>
          <div className="pt-1">
            <p className="text-sm font-semibold text-ink-900">{step.title}</p>
            <p className="mt-0.5 text-[13px] leading-relaxed text-ink-900/55">{step.text}</p>
          </div>
        </li>
      ))}
    </ol>
  )
}
