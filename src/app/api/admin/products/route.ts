import { NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { requireAdmin } from '@/lib/auth-guard'
import { productSchema } from '@/lib/validations'

// Route d'API : toujours exécutée à la demande, jamais pré-calculée au build.
export const dynamic = 'force-dynamic'

/** GET /api/admin/products — liste complète (actifs + inactifs) pour le back-office */
export async function GET() {
  const { response: unauthorized } = await requireAdmin()
  if (unauthorized) return unauthorized

  const supabase = createAdminClient()
  const { data: products, error } = await supabase
    .from('products')
    .select('*')
    .order('sort_order', { ascending: true })

  if (error) {
    return NextResponse.json({ error: 'Impossible de charger les produits' }, { status: 500 })
  }

  return NextResponse.json({ products })
}

/** POST /api/admin/products — création d'une nouvelle offre */
export async function POST(request: Request) {
  const { response: unauthorized } = await requireAdmin()
  if (unauthorized) return unauthorized

  const body = await request.json()
  const parsed = productSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Données invalides', details: parsed.error.flatten() },
      { status: 400 }
    )
  }

  const supabase = createAdminClient()
  const { data: product, error } = await supabase
    .from('products')
    .insert({
      title: parsed.data.title,
      slug: parsed.data.slug,
      category: parsed.data.category,
      type: parsed.data.type,
      price: parsed.data.price,
      compare_at_price: parsed.data.compareAtPrice || null,
      image: parsed.data.image || null,
      description: parsed.data.description,
      features: parsed.data.features,
      duration_label: parsed.data.durationLabel || '1 mois',
      active: parsed.data.active,
    })
    .select()
    .single()

  if (error) {
    if (error.code === '23505') {
      return NextResponse.json({ error: 'Ce slug est déjà utilisé' }, { status: 409 })
    }
    return NextResponse.json({ error: 'Impossible de créer le produit' }, { status: 500 })
  }

  return NextResponse.json({ product }, { status: 201 })
}
