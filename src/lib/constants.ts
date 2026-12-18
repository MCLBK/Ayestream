export const SITE_NAME = process.env.NEXT_PUBLIC_SITE_NAME || 'AyeStream'
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'

export const CATEGORY_LABELS: Record<string, string> = {
  streaming: 'Streaming',
  ia: 'Intelligence Artificielle',
  musique: 'Musique',
  autre: 'Autres services',
}

export const CATEGORIES = [
  { value: 'all', label: 'Toutes les offres' },
  { value: 'streaming', label: 'Streaming' },
  { value: 'ia', label: 'Intelligence Artificielle' },
  { value: 'musique', label: 'Musique' },
] as const

export const FULFILLMENT_LABELS: Record<string, string> = {
  awaiting_payment: 'En attente de paiement',
  delivered: 'Livré par email',
  whatsapp_pending: 'En attente WhatsApp',
  whatsapp_sent: 'Redirigé vers WhatsApp',
  failed: 'Échec',
}

export const PAYMENT_STATUS_LABELS: Record<string, string> = {
  pending: 'En attente',
  paid: 'Payé',
  failed: 'Échoué',
  cancelled: 'Annulé',
  refunded: 'Remboursé',
}
