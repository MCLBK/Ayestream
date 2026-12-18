import { NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'

// Statut toujours lu en direct : jamais servi depuis le cache de données Next.js
export const dynamic = 'force-dynamic'

/**
 * GET /api/orders/[id]
 * Retourne le statut courant d'une commande — utilisé par la page de
 * confirmation pour savoir si le paiement est validé (polling léger) et
 * si l'accès a été livré / le lien WhatsApp est prêt.
 *
 * Ne retourne JAMAIS les identifiants de comptes : uniquement le statut
 * et les métadonnées nécessaires à l'affichage.
 */
export async function GET(_request: Request, { params }: { params: { id: string } }) {
  const supabase = createAdminClient()

  const { data: order, error } = await supabase
    .from('orders')
    .select(
      'id, order_number, product_title, product_price, product_type, payment_status, fulfillment_status, whatsapp_link, activation_email, created_at'
    )
    .eq('id', params.id)
    .single()

  if (error || !order) {
    return NextResponse.json({ error: 'Commande introuvable' }, { status: 404 })
  }

  return NextResponse.json({ order })
}
