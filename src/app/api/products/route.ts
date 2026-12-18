import { NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'

// Route d'API : toujours exécutée à la demande, jamais pré-calculée au build.
export const dynamic = 'force-dynamic'

/**
 * GET /api/products?category=streaming
 * Liste publique des produits actifs. Utilise le client admin côté
 * serveur uniquement pour simplifier les filtres ; les données exposées
 * restent strictement publiques (catalogue).
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const category = searchParams.get('category')

  const supabase = createAdminClient()
  let query = supabase
    .from('products')
    .select('*')
    .eq('active', true)
    .order('sort_order', { ascending: true })

  if (category && category !== 'all') {
    query = query.eq('category', category)
  }

  const { data: products, error } = await query

  if (error) {
    return NextResponse.json({ error: 'Impossible de charger les offres' }, { status: 500 })
  }

  return NextResponse.json({ products })
}
