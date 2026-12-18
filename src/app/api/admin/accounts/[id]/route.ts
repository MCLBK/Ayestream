import { NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { requireAdmin } from '@/lib/auth-guard'

// Route d'API : toujours exécutée à la demande, jamais pré-calculée au build.
export const dynamic = 'force-dynamic'

/** DELETE /api/admin/accounts/[id] — retire un compte du stock (uniquement si non utilisé) */
export async function DELETE(_request: Request, { params }: { params: { id: string } }) {
  const { response: unauthorized } = await requireAdmin()
  if (unauthorized) return unauthorized

  const supabase = createAdminClient()

  const { data: account } = await supabase
    .from('accounts')
    .select('available')
    .eq('id', params.id)
    .single()

  if (account && !account.available) {
    return NextResponse.json(
      { error: 'Impossible de supprimer un compte déjà assigné à une commande' },
      { status: 409 }
    )
  }

  const { error } = await supabase.from('accounts').delete().eq('id', params.id)

  if (error) {
    return NextResponse.json({ error: 'Impossible de supprimer le compte' }, { status: 500 })
  }

  return NextResponse.json({ success: true })
}
