import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ArrowRight, Check, ChevronRight, Lock, ShieldCheck, Smartphone } from 'lucide-react'
import { createAdminClient } from '@/lib/supabase/admin'
import { Container } from '@/components/ui/Container'
import { buttonVariants } from '@/components/ui/Button'
import { Reveal } from '@/components/ui/Reveal'
import { ProductVisual } from '@/components/products/ProductVisual'
import { ProductCard } from '@/components/products/ProductCard'
import { Price } from '@/components/products/Price'
import { DeliveryMode, DELIVERY_COPY } from '@/components/products/DeliveryMode'
import { AfterPayment } from '@/components/products/AfterPayment'
import { formatPrice } from '@/lib/utils'
import { CATEGORY_LABELS } from '@/lib/constants'
import type { Product } from '@/types'

export const revalidate = 60

async function getProduct(slug: string): Promise<Product | null> {
  const supabase = createAdminClient()
  const { data } = await supabase.from('products').select('*').eq('slug', slug).eq('active', true).single()
  return data
}

async function getRelated(product: Product): Promise<Product[]> {
  const supabase = createAdminClient()
  const { data } = await supabase
    .from('products')
    .select('*')
    .eq('active', true)
    .eq('category', product.category)
    .neq('id', product.id)
    .order('sort_order', { ascending: true })
    .limit(3)
  return (data as Product[]) || []
}

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const product = await getProduct(params.slug)
  if (!product) return {}
  return {
    title: product.title,
    description: product.description,
    openGraph: {
      title: product.title,
      description: product.description,
      images: product.image ? [{ url: product.image }] : [{ url: '/og', width: 1200, height: 630 }],
    },
  }
}

export default async function ProductDetailPage({ params }: { params: { slug: string } }) {
  const product = await getProduct(params.slug)
  if (!product) notFound()

  const related = await getRelated(product)
  const duration = product.duration_label || '1 mois'
  const categoryLabel = CATEGORY_LABELS[product.category] || product.category

  return (
    <div className="pb-28 lg:pb-0">
      <Container>
        {/* Fil d'Ariane */}
        <nav aria-label="Fil d'Ariane" className="pt-6 sm:pt-8">
          <ol className="flex items-center gap-1.5 overflow-hidden whitespace-nowrap font-mono text-micro uppercase text-ink-900/45">
            <li>
              <Link href="/offres" className="hover:text-ink-900">
                Offres
              </Link>
            </li>
            <ChevronRight className="h-3 w-3 shrink-0" aria-hidden />
            <li>
              <Link href={`/offres?category=${product.category}`} className="hover:text-ink-900">
                {categoryLabel}
              </Link>
            </li>
            <ChevronRight className="h-3 w-3 shrink-0" aria-hidden />
            <li className="truncate text-ink-900" aria-current="page">
              {product.title}
            </li>
          </ol>
        </nav>

        {/* Mobile : visuel, achat, détails. Desktop : visuel + détails à gauche, achat collant à droite. */}
        <div className="mt-6 grid gap-10 lg:mt-8 lg:grid-cols-[1.15fr_1fr] lg:gap-x-14 lg:gap-y-0">
          <Reveal className="min-w-0 lg:col-start-1 lg:row-start-1">
            <ProductVisual
              product={product}
              variant="hero"
              priority
              sizes="(max-width: 1024px) 100vw, 640px"
              className="aspect-[4/3] w-full rounded-3xl"
            />
          </Reveal>

          <aside className="lg:col-start-2 lg:row-span-2 lg:row-start-1">
            <div className="lg:sticky lg:top-24">
              <PurchasePanel product={product} duration={duration} />
            </div>
          </aside>

          <div className="min-w-0 lg:col-start-1 lg:row-start-2">
            <section className="border-t border-ink-900/10 pt-10 lg:mt-12">
              <h2 className="label-mono">Description</h2>
              <p className="mt-4 whitespace-pre-line text-[16px] leading-relaxed text-ink-900/70">{product.description}</p>
            </section>

            {product.features?.length > 0 && (
              <section className="mt-10 border-t border-ink-900/10 pt-10">
                <h2 className="label-mono">Inclus dans l&apos;accès</h2>
                <ul className="mt-5 grid gap-x-8 gap-y-3 sm:grid-cols-2">
                  {product.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-3 text-[15px] text-ink-900/80">
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-brand-50 text-brand-700">
                        <Check className="h-3.5 w-3.5" aria-hidden />
                      </span>
                      {feature}
                    </li>
                  ))}
                </ul>
              </section>
            )}

            <section className="mt-10 border-t border-ink-900/10 pt-10">
              <h2 className="label-mono">Après votre paiement</h2>
              <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-ink-900/60">{DELIVERY_COPY[product.type].detail}</p>
              <AfterPayment type={product.type} className="mt-6" />
            </section>
          </div>
        </div>
      </Container>

      {related.length > 0 && (
        <section className="mt-20 border-t border-ink-900/[0.07] bg-surface-muted py-16 [--card-notch:#F3F4F6] sm:mt-28 sm:py-20">
          <Container>
            <div className="flex items-end justify-between gap-6">
              <h2 className="font-display text-heading font-semibold text-ink-900 sm:text-[28px]">
                Dans le même univers
              </h2>
              <Link href={`/offres?category=${product.category}`} className="group hidden items-center gap-2 text-sm font-semibold text-ink-900 sm:inline-flex">
                {categoryLabel}
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </div>
            <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </Container>
        </section>
      )}

      {/* Barre d'achat mobile, toujours à portée de pouce */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-ink-900/[0.08] bg-white/95 px-5 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur-xl lg:hidden">
        <div className="mx-auto flex max-w-xl items-center justify-between gap-4">
          <Price price={product.price} duration={duration} size="sm" />
          <Link href={`/checkout/${product.slug}`} className={buttonVariants({ size: 'md', className: 'shrink-0 px-6' })}>
            Acheter
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  )
}

function PurchasePanel({ product, duration }: { product: Product; duration: string }) {
  return (
    <div className="overflow-hidden rounded-3xl border border-ink-900/[0.08] bg-white shadow-soft [--notch-bg:#FAFAF8]">
      <div className="p-6 sm:p-7">
        <DeliveryMode type={product.type} variant="long" />
        <h1 className="mt-3 font-display text-[32px] font-semibold leading-[1.1] tracking-[-0.03em] text-ink-900 sm:text-[38px]">
          {product.title}
        </h1>
        <p className="mt-3 line-clamp-3 text-[15px] leading-relaxed text-ink-900/60">{product.description}</p>
      </div>

      <div className="perforation" aria-hidden />

      <div className="p-6 sm:p-7">
        <div className="flex items-end justify-between gap-4">
          <Price price={product.price} compareAt={product.compare_at_price} size="lg" />
          <p className="pb-1 text-right font-mono text-micro uppercase text-ink-900/45">
            Durée
            <span className="mt-0.5 block font-body text-sm font-semibold normal-case tracking-normal text-ink-900">{duration}</span>
          </p>
        </div>

        <Link
          href={`/checkout/${product.slug}`}
          className={buttonVariants({ size: 'lg', className: 'mt-6 w-full' })}
        >
          Acheter — {formatPrice(product.price)}
        </Link>

        <ul className="mt-5 space-y-2.5 text-[13px] text-ink-900/60">
          <li className="flex items-center gap-2.5">
            <Lock className="h-3.5 w-3.5 shrink-0 text-ink-900/40" aria-hidden />
            Paiement sur la page sécurisée de FedaPay
          </li>
          <li className="flex items-center gap-2.5">
            <Smartphone className="h-3.5 w-3.5 shrink-0 text-ink-900/40" aria-hidden />
            Mobile Money ou carte bancaire
          </li>
          <li className="flex items-center gap-2.5">
            <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-ink-900/40" aria-hidden />
            Commande validée uniquement après confirmation de FedaPay
          </li>
        </ul>
      </div>
    </div>
  )
}
