import { ProductVisual } from '@/components/products/ProductVisual'
import { DeliveryMode } from '@/components/products/DeliveryMode'
import { AfterPayment } from '@/components/products/AfterPayment'
import { formatPrice } from '@/lib/utils'
import { cn } from '@/lib/utils'
import type { Product } from '@/types'

/** Ligne produit compacte (vignette + titre + prix), commune aux deux variantes */
function ProductLine({ product }: { product: Product }) {
  return (
    <div className="flex items-center gap-4">
      <ProductVisual product={product} variant="thumb" sizes="56px" className="h-14 w-14 shrink-0 rounded-xl" />
      <div className="min-w-0 flex-1">
        <p className="truncate text-[15px] font-semibold text-ink-900">{product.title}</p>
        <p className="mt-0.5 font-mono text-micro uppercase text-ink-900/45">{product.duration_label || '1 mois'}</p>
      </div>
      <p className="shrink-0 font-display text-base font-semibold tabular text-ink-900">{formatPrice(product.price)}</p>
    </div>
  )
}

export function OrderSummary({ product, className }: { product: Product; className?: string }) {
  const compare = product.compare_at_price && product.compare_at_price > product.price ? product.compare_at_price : null

  return (
    <section
      aria-label="Récapitulatif de la commande"
      className={cn('overflow-hidden rounded-2xl border border-ink-900/[0.08] bg-white shadow-xs [--notch-bg:#FAFAF8]', className)}
    >
      <div className="p-5 sm:p-6">
        <h2 className="label-mono">Votre commande</h2>
        <div className="mt-4">
          <ProductLine product={product} />
        </div>

        <dl className="mt-6 space-y-2.5 text-sm">
          {compare && (
            <div className="flex justify-between">
              <dt className="text-ink-900/55">Prix habituel</dt>
              <dd className="tabular text-ink-900/45 line-through">{formatPrice(compare)}</dd>
            </div>
          )}
          <div className="flex justify-between">
            <dt className="text-ink-900/55">Livraison</dt>
            <dd>
              <DeliveryMode type={product.type} />
            </dd>
          </div>
        </dl>
      </div>

      <div className="perforation" aria-hidden />

      <div className="flex items-baseline justify-between p-5 sm:p-6">
        <span className="text-[15px] font-semibold text-ink-900">Total à payer</span>
        <span className="font-display text-[26px] font-semibold tabular tracking-tight text-ink-900">{formatPrice(product.price)}</span>
      </div>
    </section>
  )
}

/** Version mobile : une seule ligne, au-dessus du formulaire */
export function OrderSummaryCompact({ product }: { product: Product }) {
  return (
    <section aria-label="Récapitulatif de la commande" className="rounded-2xl border border-ink-900/[0.08] bg-white p-4 shadow-xs">
      <ProductLine product={product} />
    </section>
  )
}

export function WhatHappensNext({ product }: { product: Product }) {
  return (
    <section className="rounded-2xl border border-ink-900/[0.08] bg-surface-paper p-5 sm:p-6">
      <h2 className="label-mono">Ensuite</h2>
      <AfterPayment type={product.type} compact className="mt-5" />
    </section>
  )
}
