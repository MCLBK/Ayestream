import { NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { requireAdmin } from '@/lib/auth-guard'
import { productSchema } from '@/lib/validations'

// Route d'API : toujours exécutée à la demande, jamais pré-calculée au build.
export const dynamic = 'force-dynamic'

/** PUT /api/admin/products/[id] — édition d'une offre existante */
export async function PUT(request: Request, { params }: { params: { id: string } }) {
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
    .update({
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
    .eq('id', params.id)
    .select()
    .single()

  if (error || !product) {
    return NextResponse.json({ error: 'Impossible de mettre à jour le produit' }, { status: 500 })
  }

  return NextResponse.json({ product })
}

/** DELETE /api/admin/products/[id] */
export async function DELETE(_request: Request, { params }: { params: { id: string } }) {
  const { response: unauthorized } = await requireAdmin()
  if (unauthorized) return unauthorized

  const supabase = createAdminClient()
  const { error } = await supabase.from('products').delete().eq('id', params.id)

  if (error) {
    return NextResponse.json({ error: 'Impossible de supprimer le produit' }, { status: 500 })
  }

  return NextResponse.json({ success: true })
}
