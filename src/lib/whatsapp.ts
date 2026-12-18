/**
 * Génération du lien WhatsApp pré-rempli pour les activations manuelles
 * (Spotify, Apple Music, ChatGPT, Claude IA, Grok IA...).
 *
 * IMPORTANT : ce lien ne doit être généré/affiché qu'APRÈS confirmation
 * réelle du paiement FedaPay (vérifiée côté serveur). Voir
 * src/app/confirmation/[orderId]/page.tsx qui ne révèle le bouton que
 * lorsque order.payment_status === 'paid'.
 */

interface WhatsAppMessageParams {
  orderNumber: string
  productTitle: string
  activationEmail: string
  customerPhone?: string
}

export function buildWhatsAppMessage(params: WhatsAppMessageParams): string {
  const lines = [
    `Bonjour AyeStream,`,
    ``,
    `Je viens de payer ma commande et je souhaite activer mon accès :`,
    ``,
    `- Commande : ${params.orderNumber}`,
    `- Produit : ${params.productTitle}`,
    `- Email à activer : ${params.activationEmail}`,
    ``,
    `Merci de procéder à l'activation.`,
  ]
  return lines.join('\n')
}

export function buildWhatsAppLink(params: WhatsAppMessageParams): string {
  const phoneNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER
  if (!phoneNumber) {
    throw new Error('NEXT_PUBLIC_WHATSAPP_NUMBER manquant dans les variables d\'environnement')
  }
  const message = buildWhatsAppMessage(params)
  return `https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`
}
