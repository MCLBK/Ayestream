/**
 * next/image refuse (erreur d'exécution) toute URL distante dont l'hôte
 * n'est pas déclaré dans next.config.js. Les URLs saisies dans l'admin
 * (logo, images produits) peuvent venir de n'importe quel CDN : on
 * n'active donc l'optimisation que pour les hôtes autorisés, et on
 * affiche les autres sans optimisation plutôt que de faire planter la page.
 */
const OPTIMIZABLE_HOSTS = [/\.supabase\.co$/i, /^images\.unsplash\.com$/i]

export function canOptimizeImage(src: string): boolean {
  if (src.startsWith('/')) return true
  try {
    const { hostname, protocol } = new URL(src)
    return protocol === 'https:' && OPTIMIZABLE_HOSTS.some((re) => re.test(hostname))
  } catch {
    return false
  }
}

/** Une URL d'image exploitable (chemin local ou http(s)) */
export function isUsableImageSrc(src: string | null | undefined): src is string {
  if (!src) return false
  const value = src.trim()
  if (value.startsWith('/')) return true
  return /^https?:\/\//i.test(value)
}
