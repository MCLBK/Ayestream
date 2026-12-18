export const metadata = { title: 'Administration', robots: { index: false, follow: false } }

// Toutes les routes /admin/* sont rendues dynamiquement à chaque requête :
// elles dépendent de la session Supabase Auth courante et de données
// toujours à jour (stock de comptes, commandes...). Aucune mise en cache
// statique ne doit jamais s'appliquer au back-office.
export const dynamic = 'force-dynamic'

/**
 * Layout racine de /admin/*. Volontairement minimal : la mise en page
 * avec sidebar ne s'applique qu'aux pages internes du back-office,
 * définies dans le groupe de routes (dashboard) — la page de connexion
 * /admin/login reste donc plein écran, sans navigation.
 *
 * La protection d'accès (vérification de la session Supabase Auth) est
 * assurée par middleware.ts à la racine du projet.
 */
export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return children
}
