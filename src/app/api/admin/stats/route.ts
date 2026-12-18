import { NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { requireAdmin } from '@/lib/auth-guard'

// Route d'API : toujours exécutée à la demande, jamais pré-calculée au build.
export const dynamic = 'force-dynamic'

/**
 * GET /api/admin/stats
 * Calcule les indicateurs clés affichés sur le dashboard admin :
 * ventes, commandes, revenus, stock de comptes restants.
 */
export async function GET() {
  const { response: unauthorized } = await requireAdmin()
  if (unauthorized) return unauthorized

  const supabase = createAdminClient()

  const [{ data: paidOrders }, { count: totalOrders }, { count: pendingOrders }, { count: availableAccounts }, { count: totalProducts }] =
    await Promise.all([
      supabase.from('orders').select('product_price, created_at').eq('payment_status', 'paid'),
      supabase.from('orders').select('*', { count: 'exact', head: true }),
      supabase.from('orders').select('*', { count: 'exact', head: true }).eq('payment_status', 'pending'),
      supabase.from('accounts').select('*', { count: 'exact', head: true }).eq('available', true),
      supabase.from('products').select('*', { count: 'exact', head: true }).eq('active', true),
    ])

  const totalRevenue = (paidOrders || []).reduce((sum, o) => sum + (o.product_price || 0), 0)

  // Revenu des 30 derniers jours pour le mini-graphique
  const thirtyDaysAgo = new Date()
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)
  const recentRevenue = (paidOrders || [])
    .filter((o) => new Date(o.created_at) >= thirtyDaysAgo)
    .reduce((sum, o) => sum + (o.product_price || 0), 0)

  return NextResponse.json({
    stats: {
      totalRevenue,
      recentRevenue,
      totalOrders: totalOrders || 0,
      paidOrdersCount: (paidOrders || []).length,
      pendingOrders: pendingOrders || 0,
      availableAccounts: availableAccounts || 0,
      totalProducts: totalProducts || 0,
    },
  })
}
