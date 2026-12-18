import { createAdminClient } from '@/lib/supabase/admin'
import { BrandingForm } from '@/components/admin/BrandingForm'
import type { Settings } from '@/types'

export const metadata = { title: 'Branding' }

export default async function AdminBrandingPage() {
  const supabase = createAdminClient()
  const { data: settings } = await supabase.from('settings').select('*').eq('id', 1).single()

  return <BrandingForm initialSettings={(settings as Settings) || null} />
}
