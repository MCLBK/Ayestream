import { NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { requireAdmin } from '@/lib/auth-guard'

// Route d'API : toujours exécutée à la demande, jamais pré-calculée au build.
export const dynamic = 'force-dynamic'

/**
 * GET /api/admin/orders
 * GET /api/admin/orders?format=csv  -> export CSV téléchargeable
 * GET /api/admin/orders?status=paid -> filtre par statut de paiement
 */
export async function GET(request: Request) {
  const { response: unauthorized } = await requireAdmin()
  if (unauthorized) return unauthorized

  const { searchParams } = new URL(request.url)
  const format = searchParams.get('format')
  const status = searchParams.get('status')

  const supabase = createAdminClient()
  let query = supabase.from('orders').select('*').order('created_at', { ascending: false })

  if (status) {
    query = query.eq('payment_status', status)
  }

  const { data: orders, error } = await query

  if (error) {
    return NextResponse.json({ error: 'Impossible de charger les commandes' }, { status: 500 })
  }

  if (format === 'csv') {
    const headers = [
      'Numero',
      'Produit',
      'Type',
      'Prix',
      'Email client',
      'Telephone',
      'Email activation',
      'Statut paiement',
      'Statut livraison',
      'Date',
    ]
    const rows = (orders || []).map((o) => [
      o.order_number,
      o.product_title,
      o.product_type,
      o.product_price,
      o.customer_email,
      o.customer_phone || '',
      o.activation_email || '',
      o.payment_status,
      o.fulfillment_status,
      o.created_at,
    ])
    const csv = [headers, ...rows]
      .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      .join('\n')

    return new NextResponse(csv, {
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="ayestream-commandes-${Date.now()}.csv"`,
      },
    })
  }

  return NextResponse.json({ orders })
}
