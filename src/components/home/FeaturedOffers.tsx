import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { Container } from '@/components/ui/Container'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { Reveal } from '@/components/ui/Reveal'
import { ProductCard } from '@/components/products/ProductCard'
import { ProductGrid } from '@/components/products/ProductGrid'
import type { Product } from '@/types'

/**
 * Sélection mise en avant (ordre défini dans l'admin via sort_order).
 * Mobile : rail horizontal à défilement aimanté plutôt qu'une longue colonne.
 */
export function FeaturedOffers({ products }: { products: Product[] }) {
  const selection = products.slice(0, 6)

  return (
    <section className="border-b border-ink-900/[0.07] bg-surface-muted py-14 [--card-notch:#F3F4F6] sm:py-20">
      <Container>
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <Reveal>
            <SectionHeading
              eyebrow="Sélection"
              title="Les accès les plus demandés"
              description="Le prix affiché est le montant réglé sur FedaPay. La durée d'accès figure sur chaque pass."
            />
          </Reveal>
          <Link
            href="/offres"
            className="group inline-flex shrink-0 items-center gap-2 text-sm font-semibold text-ink-900"
          >
            Tout le catalogue
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>

        {selection.length === 0 ? (
          <div className="mt-12">
            <ProductGrid products={[]} showReset={false} emptyTitle="Le catalogue arrive" emptyDescription="Les premières offres seront publiées très prochainement." />
          </div>
        ) : (
          <>
            {/* Rail mobile */}
            <div className="-mx-5 mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-2 no-scrollbar sm:hidden">
              {selection.map((product) => (
                <div key={product.id} className="w-[82%] shrink-0 snap-start">
                  <ProductCard product={product} />
                </div>
              ))}
            </div>
            {/* Grille tablette / desktop */}
            <div className="mt-12 hidden grid-cols-2 gap-5 sm:grid lg:grid-cols-3">
              {selection.map((product, i) => (
                <Reveal key={product.id} delay={(i % 3) * 0.06} className="h-full">
                  <ProductCard product={product} />
                </Reveal>
              ))}
            </div>
          </>
        )}

        {/* Repères pratiques, sous la sélection */}
        <dl className="mt-12 grid divide-y divide-ink-900/[0.08] border-t border-ink-900/[0.08] sm:mt-14 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          {[
            ['Paiement', 'FedaPay'],
            ['Moyens', 'Mobile Money, carte'],
            ['Support', 'WhatsApp, 7j/7'],
          ].map(([k, v]) => (
            <div key={k} className="flex items-baseline justify-between gap-4 py-3 sm:block sm:px-6 sm:py-0 sm:pt-5 sm:first:pl-0">
              <dt className="label">{k}</dt>
              <dd className="text-sm font-medium leading-snug text-ink-900 sm:mt-0.5">{v}</dd>
            </div>
          ))}
        </dl>
      </Container>
    </section>
  )
}
