import Link from 'next/link'
import { ArrowRight, Check } from 'lucide-react'
import { ProductVisual } from './ProductVisual'
import { Price } from './Price'
import { DeliveryMode } from './DeliveryMode'
import { cn } from '@/lib/utils'
import type { Product } from '@/types'

/**
 * Carte produit au format "pass" : visuel du service, deux avantages
 * clés, puis un talon perforé portant le prix — l'objet que le client
 * achète est littéralement un accès.
 */
export function ProductCard({ product, className, priority }: { product: Product; className?: string; priority?: boolean }) {
  const highlights = (product.features || []).slice(0, 2)

  return (
    <Link
      href={`/produit/${product.slug}`}
      className={cn(
        'group flex h-full flex-col overflow-hidden rounded-2xl border border-ink-900/[0.07] bg-white shadow-xs',
        'transition-[box-shadow,transform,border-color] duration-300 ease-out hover:-translate-y-0.5 hover:border-ink-900/[0.12] hover:shadow-lift',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2',
        className
      )}
      style={{ ['--notch-bg' as string]: 'var(--card-notch, #FAFAF8)' }}
    >
      <ProductVisual
        product={product}
        priority={priority}
        className="aspect-[16/10] w-full [&_img]:transition-transform [&_img]:duration-700 [&_img]:ease-out group-hover:[&_img]:scale-[1.03]"
      />

      <div className="flex flex-1 flex-col px-5 pb-5 pt-4">
        <DeliveryMode type={product.type} />
        <h3 className="mt-2 font-display text-[19px] font-semibold leading-snug tracking-tight text-ink-900">
          {product.title}
        </h3>

        {highlights.length > 0 ? (
          <ul className="mt-3 space-y-1.5">
            {highlights.map((feature) => (
              <li key={feature} className="flex items-start gap-2 text-[13px] leading-snug text-ink-900/60">
                <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ink-900/35" aria-hidden />
                <span className="line-clamp-1">{feature}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 line-clamp-2 text-[13px] leading-relaxed text-ink-900/60">{product.description}</p>
        )}
        <div className="flex-1" />
      </div>

      <div className="perforation mx-0" aria-hidden />

      <div className="flex items-end justify-between gap-3 px-5 py-4">
        <Price price={product.price} compareAt={product.compare_at_price} duration={product.duration_label || '1 mois'} size="sm" />
        <span
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-ink-900/[0.05] text-ink-900 transition-colors duration-200 group-hover:bg-ink-900 group-hover:text-white"
          aria-hidden
        >
          <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" />
        </span>
      </div>
    </Link>
  )
}
