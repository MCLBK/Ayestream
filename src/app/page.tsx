import { Hero } from '@/components/home/Hero'
import { Universes } from '@/components/home/Universes'
import { FeaturedOffers } from '@/components/home/FeaturedOffers'
import { HowItWorks } from '@/components/home/HowItWorks'
import { Faq } from '@/components/home/Faq'
import { ClosingCTA } from '@/components/home/ClosingCTA'
import { createAdminClient } from '@/lib/supabase/admin'
import { getSettings } from '@/lib/get-settings'
import type { Product } from '@/types'

// Le catalogue et le branding modifiés dans l'admin apparaissent en moins d'une minute
export const revalidate = 60

/** Catalogue actif, lu une seule fois et partagé entre les sections */
async function getActiveProducts(): Promise<Product[]> {
  try {
    const supabase = createAdminClient()
    const { data } = await supabase
      .from('products')
      .select('*')
      .eq('active', true)
      .order('sort_order', { ascending: true })
    return (data as Product[]) || []
  } catch {
    return []
  }
}

export default async function HomePage() {
  const [settings, products] = await Promise.all([getSettings(), getActiveProducts()])
  const whatsapp = settings?.whatsapp_number || process.env.NEXT_PUBLIC_WHATSAPP_NUMBER

  return (
    <>
      <Hero products={products} />
      <FeaturedOffers products={products} />
      <Universes products={products} />
      <HowItWorks products={products} />
      <Faq whatsappNumber={whatsapp} />
      <ClosingCTA whatsappNumber={whatsapp} />
    </>
  )
}
