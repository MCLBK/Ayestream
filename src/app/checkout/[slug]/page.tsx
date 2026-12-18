import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { createAdminClient } from '@/lib/supabase/admin'
import { OrderSummary, OrderSummaryCompact, WhatHappensNext } from '@/components/checkout/OrderSummary'
import { CheckoutForm } from '@/components/checkout/CheckoutForm'
import { CheckoutSteps } from '@/components/checkout/CheckoutSteps'
import type { Product } from '@/types'

export const metadata: Metadata = { title: 'Finaliser ma commande', robots: { index: false } }

// Prix et disponibilité toujours lus en direct au moment de payer
export const dynamic = 'force-dynamic'

async function getProduct(slug: string): Promise<Product | null> {
  const supabase = createAdminClient()
  const { data } = await supabase.from('products').select('*').eq('slug', slug).eq('active', true).single()
  return data
}

export default async function CheckoutPage({ params }: { params: { slug: string } }) {
  const product = await getProduct(params.slug)
  if (!product) notFound()

  return (
    <div className="mx-auto w-full max-w-5xl px-5 pb-20 pt-8 sm:px-8 sm:pt-10">
      <CheckoutSteps current={0} />

      <div className="mt-8 grid gap-8 lg:mt-10 lg:grid-cols-[1.2fr_1fr] lg:gap-12">
        <div className="min-w-0">
          <h1 className="font-display text-[26px] font-semibold leading-tight tracking-[-0.025em] text-ink-900 sm:text-[32px]">
            Finaliser la commande
          </h1>
          <p className="mt-2 text-[15px] text-ink-900/55">Une minute suffit. Aucun compte à créer.</p>

          <div className="mt-6 lg:hidden">
            <OrderSummaryCompact product={product} />
          </div>

          <div className="mt-8">
            <CheckoutForm product={product} />
          </div>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-8 lg:self-start">
          <OrderSummary product={product} className="hidden lg:block" />
          <WhatHappensNext product={product} />
        </aside>
      </div>
    </div>
  )
}
