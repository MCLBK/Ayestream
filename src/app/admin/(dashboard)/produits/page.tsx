import { createAdminClient } from '@/lib/supabase/admin'
import { ProductsManager } from '@/components/admin/ProductsManager'
import type { Product } from '@/types'

export const metadata = { title: 'Produits' }

export default async function AdminProductsPage() {
  const supabase = createAdminClient()
  const { data: products } = await supabase.from('products').select('*').order('sort_order', { ascending: true })

  return <ProductsManager initialProducts={(products as Product[]) || []} />
}
