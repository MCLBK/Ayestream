import { createClient } from '@supabase/supabase-js'

/**
 * Client Supabase "admin" — utilise la clé SUPABASE_SERVICE_ROLE_KEY.
 *
 * ATTENTION : ce client CONTOURNE toutes les politiques RLS. Il doit
 * être utilisé EXCLUSIVEMENT dans du code serveur (API routes, server
 * actions) jamais importé depuis un composant client. C'est lui qui
 * permet :
 *  - l'assignation automatique de comptes après paiement,
 *  - la lecture/écriture des commandes et comptes (tables sensibles),
 *  - les opérations admin déclenchées par le webhook FedaPay (qui n'a
 *    pas de session utilisateur Supabase Auth).
 */
export function createAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

  if (!url || !serviceKey) {
    throw new Error(
      'Supabase admin client: NEXT_PUBLIC_SUPABASE_URL ou SUPABASE_SERVICE_ROLE_KEY manquant.'
    )
  }

  return createClient(url, serviceKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  })
}
