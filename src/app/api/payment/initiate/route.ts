import { NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { createFedaPayTransaction } from '@/lib/fedapay'
import { rateLimit, getClientIp } from '@/lib/rate-limit'
import { SITE_URL } from '@/lib/constants'

// Route d'API : toujours exécutée à la demande, jamais pré-calculée au build.
export const dynamic = 'force-dynamic'

/**
 * POST /api/payment/initiate
 * Body: { orderId: string }
 *
 * Crée une transaction FedaPay liée à une commande existante et renvoie
 * l'URL de paiement hébergée vers laquelle rediriger le client.
 * Le statut réel de paiement n'est JAMAIS mis à jour ici : seul le
 * webhook FedaPay (source de vérité côté serveur) le fait.
 */
export async function POST(request: Request) {
  const ip = getClientIp(request)
  const { allowed } = rateLimit(`payment-initiate:${ip}`)
  if (!allowed) {
    return NextResponse.json(
      { error: 'Trop de requêtes. Merci de réessayer dans une minute.' },
      { status: 429 }
    )
  }

  let body: { orderId?: string }
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Corps de requête invalide' }, { status: 400 })
  }

  if (!body.orderId) {
    return NextResponse.json({ error: 'orderId requis' }, { status: 400 })
  }

  const supabase = createAdminClient()

  const { data: order, error } = await supabase
    .from('orders')
    .select('*')
    .eq('id', body.orderId)
    .single()

  if (error || !order) {
    return NextResponse.json({ error: 'Commande introuvable' }, { status: 404 })
  }

  if (order.payment_status === 'paid') {
    return NextResponse.json({ error: 'Cette commande a déjà été payée' }, { status: 409 })
  }

  try {
    const { transactionId, paymentUrl, reference } = await createFedaPayTransaction({
      amount: order.product_price,
      description: `AyeStream — ${order.product_title} (${order.order_number})`,
      customerEmail: order.customer_email,
      customerPhone: order.customer_phone || undefined,
      orderNumber: order.order_number,
      callbackUrl: `${SITE_URL}/confirmation/${order.id}`,
    })

    await supabase
      .from('orders')
      .update({
        fedapay_transaction_id: String(transactionId),
        fedapay_reference: reference,
      })
      .eq('id', order.id)

    return NextResponse.json({ paymentUrl })
  } catch (err) {
    console.error('FedaPay initiate error:', err)
    return NextResponse.json(
      { error: 'Impossible d\'initier le paiement pour le moment. Merci de réessayer.' },
      { status: 502 }
    )
  }
}
