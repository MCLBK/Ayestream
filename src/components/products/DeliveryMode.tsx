import { Zap } from 'lucide-react'
import { WhatsAppIcon } from '@/components/icons/WhatsAppIcon'
import { cn } from '@/lib/utils'
import type { ProductType } from '@/types'

export const DELIVERY_COPY: Record<ProductType, { short: string; long: string; detail: string }> = {
  automatic: {
    short: 'Livraison par email',
    long: 'Livraison automatique par email',
    detail: 'Vos identifiants sont envoyés par email dès que FedaPay confirme le paiement.',
  },
  manual: {
    short: 'Activation WhatsApp',
    long: 'Activation accompagnée sur WhatsApp',
    detail: "Après confirmation du paiement, un lien WhatsApp pré-rempli vous met en relation avec l'équipe qui active votre accès.",
  },
}

/** Indication du mode de livraison — texte + icône, sans badge coloré */
export function DeliveryMode({
  type,
  variant = 'short',
  tone = 'light',
  className,
}: {
  type: ProductType
  variant?: 'short' | 'long'
  tone?: 'light' | 'dark'
  className?: string
}) {
  const Icon = type === 'automatic' ? Zap : WhatsAppIcon
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 text-[13px] font-medium',
        tone === 'dark' ? 'text-white/70' : 'text-ink-900/65',
        className
      )}
    >
      <Icon
        className={cn('h-3.5 w-3.5 shrink-0', type === 'automatic' ? 'text-brand-600' : 'text-whatsapp-dark', tone === 'dark' && type === 'automatic' && 'text-brand-500')}
        aria-hidden
      />
      {DELIVERY_COPY[type][variant]}
    </span>
  )
}
