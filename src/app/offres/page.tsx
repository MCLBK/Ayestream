import { Suspense } from 'react'
import type { Metadata } from 'next'
import { createAdminClient } from '@/lib/supabase/admin'
import { Container } from '@/components/ui/Container'
import { Eyebrow } from '@/components/ui/SectionHeading'
import { CatalogShell, CatalogResults, type CatalogCounts } from '@/components/products/CategoryFilter'
import { ProductGrid } from '@/components/products/ProductGrid'
import { UNIVERSES } from '@/lib/services'
import type { Product } from '@/types'

export const metadata: Metadata = {
  title: 'Toutes les offres',
  description: "Streaming, musique et intelligence artificielle — toutes nos offres premium en un coup d'œil.",
}

export const revalidate = 60

const OTHER_SECTION = { value: 'autre', label: 'Autres', line: 'Réseaux sociaux et autres abonnements.' }

type SearchParams = { category?: string; livraison?: string; tri?: string }

async function getProducts(): Promise<Product[]> {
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

function applyFilters(products: Product[], { category, livraison, tri }: SearchParams): Product[] {
  let list = products
  if (category && category !== 'all') list = list.filter((p) => p.category === category)
  if (livraison === 'auto') list = list.filter((p) => p.type === 'automatic')
  if (livraison === 'whatsapp') list = list.filter((p) => p.type === 'manual')
  if (tri === 'prix-asc') list = [...list].sort((a, b) => a.price - b.price)
  if (tri === 'prix-desc') list = [...list].sort((a, b) => b.price - a.price)
  return list
}

export default async function OffresPage({ searchParams }: { searchParams: SearchParams }) {
  const products = await getProducts()

  const counts: CatalogCounts = { all: products.length }
  for (const u of UNIVERSES) counts[u.value] = products.filter((p) => p.category === u.value).length
  counts.autre = products.filter((p) => p.category === 'autre').length

  // Onglet « Autres » (ex : Snapchat+) affiché seulement s'il contient des offres
  const sections = counts.autre > 0 ? [...UNIVERSES, OTHER_SECTION] : UNIVERSES

  const filtered = applyFilters(products, searchParams)
  const active = sections.find((u) => u.value === searchParams.category)
  const filteredByDelivery = Boolean(searchParams.livraison && searchParams.livraison !== 'all')

  return (
    <div className="pb-20 sm:pb-28">
      <Container>
        <header className="grid gap-6 pb-8 pt-10 sm:pt-14 md:grid-cols-[1.4fr_1fr] md:items-end">
          <div>
            <Eyebrow>Catalogue</Eyebrow>
            <h1 className="mt-2 font-display text-title font-semibold text-ink-900">
              {active ? active.label : 'Tous les accès'}
            </h1>
          </div>
          <p className="max-w-md text-[15px] leading-relaxed text-ink-900/60 md:justify-self-end md:text-right">
            {active
              ? active.line
              : 'Choisissez un service : le mode de livraison et la durée sont indiqués sur chaque pass.'}
          </p>
        </header>

        <Suspense fallback={<div className="h-[65px] border-b border-ink-900/[0.07]" />}>
          <CatalogShell categories={sections.map(({ value, label }) => ({ value, label: value === 'ia' ? 'IA' : label }))} counts={counts}>
            <CatalogResults>
              <p className="mb-5 mt-6 text-[13px] font-medium text-ink-900/45" aria-live="polite">
                {filtered.length} offre{filtered.length > 1 ? 's' : ''}
              </p>
              <ProductGrid
                products={filtered}
                emptyTitle={filteredByDelivery ? 'Aucune offre avec ce mode de livraison' : 'Aucune offre dans cette catégorie'}
                emptyDescription={
                  filteredByDelivery
                    ? 'Essayez un autre mode de livraison ou affichez toutes les offres.'
                    : 'De nouveaux accès sont ajoutés régulièrement. Parcourez les autres catégories en attendant.'
                }
              />
            </CatalogResults>
          </CatalogShell>
        </Suspense>
      </Container>
    </div>
  )
}
