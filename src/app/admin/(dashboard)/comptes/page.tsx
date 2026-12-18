import { createAdminClient } from '@/lib/supabase/admin'
import { AccountsManager, type AccountRow } from '@/components/admin/AccountsManager'
import type { Product } from '@/types'

export const metadata = { title: 'Stock de comptes' }

export default async function AdminAccountsPage() {
  const supabase = createAdminClient()

  const [{ data: accounts }, { data: products }] = await Promise.all([
    // Le mot de passe n'est volontairement PAS sélectionné : il ne doit
    // jamais transiter vers le navigateur, même côté administration.
    supabase
      .from('accounts')
      .select('id, product_id, service, email, profile_info, available, assigned_to, assigned_at, created_at, product:products(title)')
      .order('created_at', { ascending: false }),
    supabase.from('products').select('*').order('sort_order', { ascending: true }),
  ])

  return (
    <AccountsManager
      initialAccounts={(accounts as unknown as AccountRow[]) || []}
      products={(products as Product[]) || []}
    />
  )
}
