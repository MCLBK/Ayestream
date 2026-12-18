import { NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { requireAdmin } from '@/lib/auth-guard'
import { accountSchema } from '@/lib/validations'

// Route d'API : toujours exécutée à la demande, jamais pré-calculée au build.
export const dynamic = 'force-dynamic'

/**
 * GET /api/admin/accounts?productId=...
 * Liste les comptes du stock automatique (avec filtre produit optionnel).
 */
export async function GET(request: Request) {
  const { response: unauthorized } = await requireAdmin()
  if (unauthorized) return unauthorized

  const { searchParams } = new URL(request.url)
  const productId = searchParams.get('productId')

  const supabase = createAdminClient()
  let query = supabase
    .from('accounts')
    .select('*, product:products(title)')
    .order('created_at', { ascending: false })

  if (productId) {
    query = query.eq('product_id', productId)
  }

  const { data: accounts, error } = await query

  if (error) {
    return NextResponse.json({ error: 'Impossible de charger les comptes' }, { status: 500 })
  }

  return NextResponse.json({ accounts })
}

/** POST /api/admin/accounts — ajoute un compte au stock (saisie unitaire ou en masse côté UI) */
export async function POST(request: Request) {
  const { response: unauthorized } = await requireAdmin()
  if (unauthorized) return unauthorized

  const body = await request.json()
  const parsed = accountSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Données invalides', details: parsed.error.flatten() },
      { status: 400 }
    )
  }

  const supabase = createAdminClient()
  const { data: account, error } = await supabase
    .from('accounts')
    .insert({
      product_id: parsed.data.productId,
      service: parsed.data.service,
      email: parsed.data.email,
      password: parsed.data.password,
      profile_info: parsed.data.profileInfo || null,
      available: true,
    })
    .select()
    .single()

  if (error) {
    return NextResponse.json({ error: 'Impossible d\'ajouter le compte' }, { status: 500 })
  }

  return NextResponse.json({ account }, { status: 201 })
}
