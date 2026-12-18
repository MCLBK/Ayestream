'use client'

import Link from 'next/link'
import { motion, useReducedMotion } from 'framer-motion'
import { ServiceCover } from '@/components/products/ProductVisual'
import { Price } from '@/components/products/Price'
import { DeliveryMode } from '@/components/products/DeliveryMode'
import type { Product } from '@/types'

/**
 * Signature visuelle de l'accueil : trois "pass" réels du catalogue,
 * empilés comme des billets. Au survol, la pile s'écarte légèrement.
 */
const POSES = [
  { rotate: -7, x: -34, y: 18 },
  { rotate: 5, x: 30, y: 8 },
  { rotate: 0, x: 0, y: 0 },
]
const FANNED = [
  { rotate: -11, x: -70, y: 26 },
  { rotate: 9, x: 66, y: 14 },
  { rotate: -1, x: 0, y: -6 },
]

export function PassStack({ products }: { products: Product[] }) {
  const reduce = useReducedMotion()
  const passes = products.slice(0, 3)
  if (passes.length === 0) return null
  const offset = 3 - passes.length

  return (
    <motion.div
      className="relative mx-auto h-[380px] w-full max-w-[270px] sm:h-[440px] sm:max-w-[320px]"
      initial={reduce ? false : 'enter'}
      animate="rest"
      whileHover={reduce ? undefined : 'fan'}
    >
      {passes.map((product, i) => {
        const pose = POSES[i + offset]
        const fan = FANNED[i + offset]
        const front = i === passes.length - 1
        return (
          <motion.div
            key={product.id}
            className="absolute inset-x-0 top-0"
            style={{ zIndex: i + 1 }}
            variants={{
              enter: { opacity: 0, x: 0, y: 40, rotate: 0 },
              rest: { opacity: 1, ...pose, transition: { duration: 0.9, delay: 0.15 + i * 0.12, ease: [0.16, 1, 0.3, 1] } },
              fan: { opacity: 1, ...fan, transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] } },
            }}
          >
            <Link
              href={`/produit/${product.slug}`}
              tabIndex={front ? 0 : -1}
              aria-hidden={front ? undefined : true}
              className="block overflow-hidden rounded-2xl border border-ink-900/[0.08] bg-white shadow-lift focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
              style={{ ['--notch-bg' as string]: '#FAFAF8' }}
            >
              <div className="relative aspect-[16/11]">
                <ServiceCover product={product} />
              </div>
              <div className="px-5 pb-4 pt-4">
                <DeliveryMode type={product.type} />
                <p className="mt-1.5 truncate font-display text-lg font-semibold tracking-tight text-ink-900">{product.title}</p>
              </div>
              <div className="perforation" aria-hidden />
              <div className="flex items-center justify-between px-5 py-3.5">
                <Price price={product.price} duration={product.duration_label || '1 mois'} size="sm" />
                <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-ink-900/35">Pass</span>
              </div>
            </Link>
          </motion.div>
        )
      })}
    </motion.div>
  )
}
