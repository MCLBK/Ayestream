import { Badge } from '@/components/ui/Badge'
import { PAYMENT_STATUS_LABELS, FULFILLMENT_LABELS } from '@/lib/constants'
import type { FulfillmentStatus, PaymentStatus } from '@/types'

type Variant = 'success' | 'warn' | 'danger' | 'muted' | 'info'

const PAYMENT_VARIANT: Record<PaymentStatus, Variant> = {
  paid: 'success',
  pending: 'warn',
  failed: 'danger',
  cancelled: 'muted',
  refunded: 'info',
}

const FULFILLMENT_VARIANT: Record<FulfillmentStatus, Variant> = {
  delivered: 'success',
  whatsapp_sent: 'info',
  whatsapp_pending: 'warn',
  awaiting_payment: 'muted',
  failed: 'danger',
}

export function PaymentBadge({ status }: { status: PaymentStatus }) {
  return (
    <Badge variant={PAYMENT_VARIANT[status] || 'muted'} dot>
      {PAYMENT_STATUS_LABELS[status] || status}
    </Badge>
  )
}

export function FulfillmentBadge({ status }: { status: FulfillmentStatus }) {
  return (
    <Badge variant={FULFILLMENT_VARIANT[status] || 'muted'} dot>
      {FULFILLMENT_LABELS[status] || status}
    </Badge>
  )
}

/** Une commande payée dont la livraison demande une action de l'équipe */
export function needsAction(o: { payment_status: PaymentStatus; fulfillment_status: FulfillmentStatus }) {
  return o.payment_status === 'paid' && (o.fulfillment_status === 'failed' || o.fulfillment_status === 'whatsapp_pending')
}
