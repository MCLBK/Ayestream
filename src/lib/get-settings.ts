import { cache } from 'react'
import { createAdminClient } from '@/lib/supabase/admin'
import type { Settings } from '@/types'

/**
 * Récupère les paramètres de branding (logo, favicon, couleurs) pour le
 * rendu serveur du layout public. Utilise le client admin uniquement
 * par simplicité d'accès serveur ; la table "settings" est de toute
 * façon publique en lecture (voir policy RLS dans schema.sql).
 * Ne lève jamais d'exception : retourne null si Supabase n'est pas
 * encore configuré, pour ne pas casser le rendu en local sans .env.
 *
 * Enveloppé avec React `cache()` : dédoublonne automatiquement l'appel
 * lorsqu'il est invoqué à la fois depuis generateMetadata() et depuis
 * RootLayout() pour le même rendu de page.
 */
export const getSettings = cache(async (): Promise<Settings | null> => {
  try {
    const supabase = createAdminClient()
    const { data } = await supabase.from('settings').select('*').eq('id', 1).single()
    return data
  } catch {
    return null
  }
})
