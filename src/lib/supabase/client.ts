import { createBrowserClient } from '@supabase/ssr'

/**
 * Client Supabase côté navigateur — utilise uniquement la clé "anon".
 * Soumis aux politiques RLS (lecture publique des produits actifs et
 * des settings uniquement). Ne JAMAIS importer la clé service_role ici.
 */
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )
}
