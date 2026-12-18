import { createAdminClient } from '@/lib/supabase/admin'
import { OrdersTable } from '@/components/admin/OrdersTable'
import type { Order } from '@/types'

export const metadata = { title: 'Commandes' }

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: { q?: string; statut?: string; vue?: string }
}) {
  const supabase = createAdminClient()
  const { data: orders } = await supabase.from('orders').select('*').order('created_at', { ascending: false })

  return (
    <OrdersTable
      orders={(orders as Order[]) || []}
      initialQuery={searchParams.q || ''}
      initialTab={searchParams.vue || searchParams.statut || 'all'}
    />
  )
}
