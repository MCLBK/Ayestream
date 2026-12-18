'use client'

import { useState } from 'react'
import Image from 'next/image'
import { cn } from '@/lib/utils'
import { canOptimizeImage, isUsableImageSrc } from '@/lib/images'
import { getServiceTone, type ServiceLogo } from '@/lib/services'
import { CATEGORY_LABELS } from '@/lib/constants'
import type { Product } from '@/types'

type VisualProduct = Pick<Product, 'title' | 'slug' | 'category' | 'image' | 'duration_label'>

/**
 * Visuel produit. Affiche l'image fournie par l'admin si elle existe et
 * se charge ; sinon une carte propre au service (fond profond, logo
 * officiel dans sa couleur, nom), pour que le catalogue reste homogène
 * même sans visuels — ou si une image est cassée.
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

/** Logo teinté : le SVG sert de masque, la couleur vient du fond. */
function LogoMark({ logo, color, height: base }: { logo: ServiceLogo; color: string; height: number }) {
  const height = Math.round(base * (logo.scale ?? 1))
  const mask = `url(${logo.src}) center / contain no-repeat`
  return (
    <span
      aria-hidden
      className="block shrink-0"
      style={{
        height,
        width: Math.round(height * logo.ratio),
        backgroundColor: color,
        WebkitMask: mask,
        mask,
      }}
    />
  )
}

export function ServiceCover({ product, variant = 'card' }: { product: VisualProduct; variant?: 'card' | 'hero' | 'thumb' }) {
  const tone = getServiceTone(product)
  const logos = tone.logos ?? []

  if (variant === 'thumb') {
    const first = logos[0]
    return (
      <div className="absolute inset-0 flex items-center justify-center" style={{ backgroundColor: tone.bg }} aria-hidden>
        {first ? (
          <LogoMark logo={first} color={tone.accent} height={first.ratio > 1.5 ? 12 : 22} />
        ) : (
          <span className="font-display text-[15px] font-semibold text-white">{tone.mark.charAt(0)}</span>
        )}
      </div>
    )
  }

  const big = variant === 'hero'
  // Hauteur du logo : un logotype (nom écrit) est plus large, donc plus bas.
  const markHeight = big ? 64 : 40
  const wordHeight = big ? 56 : 34
  const showName = !tone.wordmark || logos.length === 0

  return (
    <div className="absolute inset-0" style={{ backgroundColor: tone.bg }} role="img" aria-label={product.title}>
      <div className={cn('absolute inset-x-0 top-0 flex items-center justify-between', big ? 'p-6 sm:p-8' : 'p-4')}>
        <span className="text-[13px] font-medium text-white/55">
          {CATEGORY_LABELS[product.category] || product.category}
        </span>
        <span className="text-[13px] font-medium text-white/55">{product.duration_label || '1 mois'}</span>
      </div>

      <div className={cn('absolute bottom-0 left-0 right-0', big ? 'p-6 sm:p-8' : 'p-4')}>
        {logos.length > 0 && (
          <div className={cn('flex items-center', big ? 'gap-5' : 'gap-3.5', showName && (big ? 'mb-5' : 'mb-3'))}>
            {logos.map((l) => (
              <LogoMark key={l.src} logo={l} color={tone.accent} height={l.ratio > 1.5 ? wordHeight : markHeight} />
            ))}
          </div>
        )}
        {showName && (
          <p
            className={cn(
              'font-display font-semibold leading-[0.95] tracking-[-0.03em] text-white',
              big ? 'text-[clamp(2rem,4.5vw,3rem)]' : 'text-[clamp(1.375rem,2.8vw,1.625rem)]'
            )}
          >
            {tone.mark}
          </p>
        )}
      </div>
    </div>
  )
}
