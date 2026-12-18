import Link from 'next/link'
import { PackageSearch } from 'lucide-react'
import { ProductCard } from './ProductCard'
import { EmptyState } from '@/components/ui/EmptyState'
import { buttonVariants } from '@/components/ui/Button'
import { cn } from '@/lib/utils'
import type { Product } from '@/types'

export function ProductGrid({
  products,
  emptyTitle = 'Aucune offre ici pour le moment',
  emptyDescription = 'De nouveaux accès sont ajoutés régulièrement. Parcourez les autres catégories en attendant.',
  showReset = true,
  className,
}: {
  products: Product[]
  emptyTitle?: string
  emptyDescription?: string
  showReset?: boolean
  className?: string
}) {
  if (products.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-ink-900/15 bg-white/60">
        <EmptyState
          icon={PackageSearch}
          title={emptyTitle}
          description={emptyDescription}
          action={
            showReset ? (
              <Link href="/offres" className={buttonVariants({ variant: 'outline', size: 'sm' })}>
                Voir toutes les offres
              </Link>
            ) : undefined
          }
        />
      </div>
    )
  }

  return (
    <div className={cn('grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3', className)}>
      {products.map((product, i) => (
        <ProductCard key={product.id} product={product} priority={i < 3} />
      ))}
    </div>
  )
}

export function ProductGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true" aria-label="Chargement des offres">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="overflow-hidden rounded-2xl border border-ink-900/[0.07] bg-white">
          <div className="skeleton aspect-[16/10] w-full" />
          <div className="space-y-3 p-5">
            <div className="skeleton h-3 w-28 rounded" />
            <div className="skeleton h-5 w-2/3 rounded" />
            <div className="skeleton h-3 w-4/5 rounded" />
          </div>
          <div className="flex items-center justify-between border-t border-dashed border-ink-900/10 px-5 py-4">
            <div className="skeleton h-6 w-24 rounded" />
            <div className="skeleton h-10 w-10 rounded-xl" />
          </div>
        </div>
      ))}
    </div>
  )
}
