import { NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { verifyFedaPaySignature, getFedaPayTransaction } from '@/lib/fedapay'
import { getResendClient, FROM_EMAIL } from '@/lib/resend'
import { buildWhatsAppLink } from '@/lib/whatsapp'
import PaymentConfirmationEmail from '@/emails/PaymentConfirmation'
import AccessDeliveryEmail from '@/emails/AccessDelivery'
import { formatPrice } from '@/lib/utils'

// Route d'API : toujours exécutée à la demande, jamais pré-calculée au build.
export const dynamic = 'force-dynamic'

/**
 * POST /api/payment/webhook
 *
 * Endpoint appelé par FedaPay lors d'un changement de statut de
 * transaction. C'EST LA SEULE source de vérité qui fait passer une
 * commande en "paid" — jamais le frontend.
 *
 * Flux :
 *  1. Vérifie la signature du webhook (anti-falsification).
 *  2. Re-vérifie le statut directement auprès de l'API FedaPay (défense
 *     en profondeur : on ne fait jamais confiance au seul payload reçu).
 *  3. Idempotence : si la commande est déjà "paid", on répond 200 sans
 *     rien refaire (FedaPay peut renvoyer le même événement plusieurs fois).
 *  4. Produit automatique -> assignation atomique d'un compte + email
 *     de livraison via Resend.
 *     Produit manuel -> génération du lien WhatsApp (affiché ensuite sur
 *     la page de confirmation, jamais avant confirmation réelle du paiement).
 */
export async function POST(request: Request) {
  const rawBody = await request.text()
  const signature = request.headers.get('x-fedapay-signature')

  const isValidSignature = await verifyFedaPaySignature(rawBody, signature)
  if (!isValidSignature) {
    console.warn('FedaPay webhook: signature invalide')
    return NextResponse.json({ error: 'Signature invalide' }, { status: 401 })
  }

  let payload: any
  try {
    payload = JSON.parse(rawBody)
  } catch {
    return NextResponse.json({ error: 'Payload JSON invalide' }, { status: 400 })
  }

  const eventName: string = payload.name || payload.event || ''
  const transactionId: string | undefined =
    payload?.entity?.id?.toString() || payload?.data?.id?.toString()

  if (!transactionId) {
    return NextResponse.json({ error: 'Transaction introuvable dans le payload' }, { status: 400 })
  }

  const isApprovedEvent = eventName.includes('approved') || eventName.includes('transaction.approved')
  const isDeclinedEvent = eventName.includes('declined')
  const isCanceledEvent = eventName.includes('canceled') || eventName.includes('cancelled')

  // Paiement refusé / annulé : la commande sort de l'état "en attente"
  // pour que le client et l'admin voient l'échec au lieu d'une attente infinie.
  if (isDeclinedEvent || isCanceledEvent) {
    return handleUnsuccessfulPayment(transactionId, isDeclinedEvent ? 'failed' : 'cancelled')
  }

  // Tous les autres événements (created, pending, …) sont ignorés.
  if (!isApprovedEvent) {
    return NextResponse.json({ received: true, ignored: true })
  }

  const supabase = createAdminClient()

  const { data: order, error: orderError } = await supabase
    .from('orders')
    .select('*, product:products(*)')
    .eq('fedapay_transaction_id', transactionId)
    .single()

  if (orderError || !order) {
    console.error('FedaPay webhook: commande introuvable pour transaction', transactionId)
    return NextResponse.json({ error: 'Commande introuvable' }, { status: 404 })
  }

  // Idempotence : déjà traité
  if (order.payment_status === 'paid') {
    return NextResponse.json({ received: true, alreadyProcessed: true })
  }

  // Défense en profondeur : on re-vérifie le statut réel auprès de FedaPay
  // plutôt que de faire confiance uniquement au contenu du webhook reçu.
  try {
    const liveTransaction = await getFedaPayTransaction(transactionId)
    if (liveTransaction.status !== 'approved') {
      console.warn('FedaPay webhook: statut serveur non approuvé', liveTransaction.status)
      return NextResponse.json({ received: true, statusMismatch: true })
    }
  } catch (err) {
    console.error('FedaPay webhook: échec de vérification du statut', err)
    return NextResponse.json({ error: 'Vérification du statut impossible' }, { status: 502 })
  }

  // 1. Marquer la commande comme payée
  await supabase
    .from('orders')
    .update({ payment_status: 'paid' })
    .eq('id', order.id)

  // 2. Email de confirmation de paiement (envoyé pour tous les types)
  try {
    const resend = getResendClient()
    await resend.emails.send({
      from: FROM_EMAIL,
      to: order.customer_email,
      subject: `Paiement confirmé — ${order.order_number}`,
      react: PaymentConfirmationEmail({
        customerEmail: order.customer_email,
        orderNumber: order.order_number,
        productTitle: order.product_title,
        amount: formatPrice(order.product_price),
      }),
    })
  } catch (err) {
    console.error('Resend: échec envoi email confirmation paiement', err)
  }

  // 3. Livraison selon le type de produit
  if (order.product_type === 'automatic') {
    const { data: assignment, error: assignError } = await supabase.rpc(
      'assign_available_account',
      { p_product_id: order.product_id, p_order_id: order.id }
    )

    const assigned = Array.isArray(assignment) ? assignment[0] : assignment

    if (assignError || !assigned) {
      // Aucun compte disponible en stock : on marque la commande pour
      // traitement manuel par l'admin plutôt que de faire échouer le webhook.
      await supabase
        .from('orders')
        .update({
          fulfillment_status: 'failed',
          notes: 'Aucun compte disponible en stock au moment du paiement — traitement manuel requis.',
        })
        .eq('id', order.id)

      console.error('Stock épuisé pour le produit', order.product_id)
      return NextResponse.json({ received: true, stockEmpty: true })
    }

    await supabase
      .from('orders')
      .update({ fulfillment_status: 'delivered', account_id: assigned.account_id })
      .eq('id', order.id)

    try {
      const resend = getResendClient()
      await resend.emails.send({
        from: FROM_EMAIL,
        to: order.customer_email,
        subject: `Vos accès ${order.product_title} sont prêts`,
        react: AccessDeliveryEmail({
          orderNumber: order.order_number,
          productTitle: order.product_title,
          service: assigned.service,
          accountEmail: assigned.account_email,
          accountPassword: assigned.account_password,
          profileInfo: assigned.profile_info,
        }),
      })
    } catch (err) {
      console.error('Resend: échec envoi email de livraison', err)
    }
  } else {
    // Produit manuel : on prépare le lien WhatsApp, qui ne sera affiché
    // au client que sur la page de confirmation APRÈS vérification du
    // statut payment_status === 'paid'.
    const whatsappLink = buildWhatsAppLink({
      orderNumber: order.order_number,
      productTitle: order.product_title,
      activationEmail: order.activation_email || order.customer_email,
      customerPhone: order.customer_phone || undefined,
    })

    await supabase
      .from('orders')
      .update({ fulfillment_status: 'whatsapp_pending', whatsapp_link: whatsappLink })
      .eq('id', order.id)
  }

  return NextResponse.json({ received: true })
}

/**
 * Transaction refusée ou annulée.
 * Mêmes garanties que le flux "approved" : le statut est re-vérifié
 * auprès de FedaPay, et seule une commande encore "pending" est modifiée
 * (une commande déjà payée n'est jamais rétrogradée).
 */
async function handleUnsuccessfulPayment(
  transactionId: string,
  nextStatus: 'failed' | 'cancelled'
) {
  try {
    const liveTransaction = await getFedaPayTransaction(transactionId)
    const live = String(liveTransaction.status || '').toLowerCase()
    const confirmed =
      nextStatus === 'failed' ? live === 'declined' : live === 'canceled' || live === 'cancelled'
    if (!confirmed) {
      console.warn('FedaPay webhook: statut serveur différent de l’événement', live)
      return NextResponse.json({ received: true, statusMismatch: true })
    }
  } catch (err) {
    console.error('FedaPay webhook: échec de vérification du statut', err)
    return NextResponse.json({ error: 'Vérification du statut impossible' }, { status: 502 })
  }

  const supabase = createAdminClient()
  const { data, error } = await supabase
    .from('orders')
    .update({ payment_status: nextStatus })
    .eq('fedapay_transaction_id', transactionId)
    .eq('payment_status', 'pending')
    .select('id')

  if (error) {
    console.error('FedaPay webhook: mise à jour du statut impossible', error)
    return NextResponse.json({ error: 'Mise à jour impossible' }, { status: 500 })
  }

  return NextResponse.json({ received: true, updated: (data?.length ?? 0) > 0 })
}
