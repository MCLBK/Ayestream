import { NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { checkoutSchema } from '@/lib/validations'
import { generateOrderNumber } from '@/lib/utils'
import { rateLimit, getClientIp } from '@/lib/rate-limit'

// Route d'API : toujours exécutée à la demande, jamais pré-calculée au build.
export const dynamic = 'force-dynamic'

/**
 * POST /api/orders
 * Crée une commande en statut "pending". Ne déclenche AUCUNE livraison :
 * c'est uniquement la confirmation du webhook FedaPay qui fera passer
 * la commande à "paid" et déclenchera la livraison automatique ou la
 * préparation du lien WhatsApp.
 */
export async function POST(request: Request) {
  const ip = getClientIp(request)
  const { allowed } = rateLimit(`orders:${ip}`)
  if (!allowed) {
    return NextResponse.json(
      { error: 'Trop de requêtes. Merci de réessayer dans une minute.' },
      { status: 429 }
    )
  }

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Corps de requête invalide' }, { status: 400 })
  }

  const parsed = checkoutSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Données invalides', details: parsed.error.flatten() },
      { status: 400 }
    )
  }

  const { productId, customerEmail, customerPhone, activationEmail } = parsed.data

  const supabase = createAdminClient()

  const { data: product, error: productError } = await supabase
    .from('products')
    .select('*')
    .eq('id', productId)
    .eq('active', true)
    .single()

  if (productError || !product) {
    return NextResponse.json({ error: 'Produit introuvable ou indisponible' }, { status: 404 })
  }

  // Pour les produits manuels (activation WhatsApp), l'email d'activation est obligatoire
  if (product.type === 'manual' && !activationEmail) {
    return NextResponse.json(
      { error: "L'email à activer est requis pour ce produit." },
      { status: 400 }
    )
  }

  const orderNumber = generateOrderNumber()

  const { data: order, error: orderError } = await supabase
    .from('orders')
    .insert({
      order_number: orderNumber,
      product_id: product.id,
      product_title: product.title,
      product_price: product.price,
      product_type: product.type,
      customer_email: customerEmail,
      customer_phone: customerPhone || null,
      activation_email: product.type === 'manual' ? activationEmail : null,
      payment_status: 'pending',
      fulfillment_status: 'awaiting_payment',
    })
    .select()
    .single()

  if (orderError || !order) {
    return NextResponse.json({ error: 'Impossible de créer la commande' }, { status: 500 })
  }

  return NextResponse.json({ order }, { status: 201 })
}
