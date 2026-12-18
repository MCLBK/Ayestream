'use client'

import { useState } from 'react'
import Image from 'next/image'
import { cn } from '@/lib/utils'
import { canOptimizeImage, isUsableImageSrc } from '@/lib/images'
import { getServiceTone } from '@/lib/services'
import { CATEGORY_LABELS } from '@/lib/constants'
import type { Product } from '@/types'

type VisualProduct = Pick<Product, 'title' | 'slug' | 'category' | 'image' | 'duration_label'>

/**
 * Visuel produit. Affiche l'image fournie par l'admin si elle existe et
 * se charge ; sinon une "cover" typographique propre au service (teinte
 * profonde + accent), pour que le catalogue reste homogène même sans
 * visuels — ou si une image est cassée.
 */
export function ProductVisual({
  product,
  className,
  sizes = '(max-width: 640px) 90vw, (max-width: 1024px) 45vw, 380px',
  priority,
  variant = 'card',
}: {
  product: VisualProduct
  className?: string
  sizes?: string
  priority?: boolean
  variant?: 'card' | 'hero' | 'thumb'
}) {
  const [failed, setFailed] = useState(false)
  const src = product.image?.trim()
  const showImage = isUsableImageSrc(src) && !failed

  return (
    <div className={cn('relative overflow-hidden bg-ink-900', className)}>
      {showImage ? (
        <Image
          src={src!}
          alt={product.title}
          fill
          sizes={sizes}
          priority={priority}
          unoptimized={!canOptimizeImage(src!)}
          onError={() => setFailed(true)}
          className="object-cover"
        />
      ) : (
        <ServiceCover product={product} variant={variant} />
      )}
    </div>
  )
}

export function ServiceCover({ product, variant = 'card' }: { product: VisualProduct; variant?: 'card' | 'hero' | 'thumb' }) {
  const tone = getServiceTone(product)

  if (variant === 'thumb') {
    return (
      <div className="absolute inset-0 flex items-center justify-center" style={{ backgroundColor: tone.bg }} aria-hidden>
        <span className="font-display text-[15px] font-semibold text-white">{tone.mark.charAt(0)}</span>
        <span className="absolute bottom-1.5 right-1.5 h-1.5 w-1.5 rounded-full" style={{ backgroundColor: tone.accent }} />
      </div>
    )
  }

  const big = variant === 'hero'

  return (
    <div className="absolute inset-0" style={{ backgroundColor: tone.bg }} role="img" aria-label={product.title}>
      {/* Lignes de trame : rappel discret d'un écran / d'une piste */}
      <div
        className="absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage: 'repeating-linear-gradient(0deg, #fff 0px, #fff 1px, transparent 1px, transparent 6px)',
        }}
        aria-hidden
      />
      <div
        className="absolute inset-0"
        style={{ background: `linear-gradient(160deg, transparent 35%, ${tone.accent}26 100%)` }}
        aria-hidden
      />
      <div className={cn('absolute inset-x-0 top-0 flex items-center justify-between', big ? 'p-6 sm:p-8' : 'p-4')}>
        <span className="font-mono text-micro uppercase text-white/55">
          {CATEGORY_LABELS[product.category] || product.category}
        </span>
        <span className="flex items-center gap-1.5 font-mono text-micro uppercase text-white/55">
          {product.duration_label || '1 mois'}
          <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: tone.accent }} />
        </span>
      </div>
      <p
        className={cn(
          'absolute bottom-0 left-0 right-0 font-display font-semibold leading-[0.9] tracking-[-0.04em] text-white',
          big ? 'p-6 text-[clamp(2.75rem,7vw,4.5rem)] sm:p-8' : 'p-4 text-[clamp(1.9rem,4vw,2.4rem)]'
        )}
      >
        {tone.mark}
      </p>
      <span className="absolute bottom-0 left-0 h-[3px] w-1/3" style={{ backgroundColor: tone.accent }} aria-hidden />
    </div>
  )
}
