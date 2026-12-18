import { NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { requireAdmin } from '@/lib/auth-guard'
import { settingsSchema } from '@/lib/validations'

// Route d'API : toujours exécutée à la demande, jamais pré-calculée au build.
export const dynamic = 'force-dynamic'

/** GET /api/admin/branding — paramètres courants (aussi consommé publiquement via /api/products pour le thème) */
export async function GET() {
  const supabase = createAdminClient()
  const { data: settings, error } = await supabase.from('settings').select('*').eq('id', 1).single()

  if (error) {
    return NextResponse.json({ error: 'Impossible de charger les paramètres' }, { status: 500 })
  }

  return NextResponse.json({ settings })
}

/** PUT /api/admin/branding — mise à jour du logo, favicon, couleurs, bannière */
export async function PUT(request: Request) {
  const { response: unauthorized } = await requireAdmin()
  if (unauthorized) return unauthorized

  const body = await request.json()
  const parsed = settingsSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Données invalides', details: parsed.error.flatten() },
      { status: 400 }
    )
  }

  const supabase = createAdminClient()
  const { data: settings, error } = await supabase
    .from('settings')
    .update({
      site_name: parsed.data.siteName,
      primary_color: parsed.data.primaryColor,
      secondary_color: parsed.data.secondaryColor,
      logo_url: parsed.data.logoUrl || null,
      favicon_url: parsed.data.faviconUrl || null,
      banner_url: parsed.data.bannerUrl || null,
      banner_text: parsed.data.bannerText || null,
      whatsapp_number: parsed.data.whatsappNumber || null,
    })
    .eq('id', 1)
    .select()
    .single()

  if (error) {
    return NextResponse.json({ error: 'Impossible de mettre à jour les paramètres' }, { status: 500 })
  }

  return NextResponse.json({ settings })
}
