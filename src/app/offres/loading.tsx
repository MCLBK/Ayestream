import { Container } from '@/components/ui/Container'
import { ProductGridSkeleton } from '@/components/products/ProductGrid'

export default function Loading() {
  return (
    <div className="pb-20">
      <Container>
        <div className="pb-8 pt-10 sm:pt-14">
          <div className="skeleton h-3 w-24 rounded" />
          <div className="skeleton mt-5 h-10 w-72 max-w-full rounded-lg" />
        </div>
        <div className="mb-6 flex gap-2 border-b border-ink-900/[0.07] pb-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="skeleton h-10 w-24 rounded-xl" />
          ))}
        </div>
        <ProductGridSkeleton />
      </Container>
    </div>
  )
}
