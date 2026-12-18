'use client'

import { usePathname } from 'next/navigation'
import { MotionConfig } from 'framer-motion'

/**
 * Habillage du site public. Le back-office (/admin) possède sa propre
 * interface : on n'y affiche ni le header ni le footer publics. Le tunnel
 * de paiement (/checkout) utilise un en-tête épuré, sans footer, pour
 * limiter les distractions au moment de payer.
 */
export function SiteChrome({
  header,
  checkoutHeader,
  footer,
  announcement,
  children,
}: {
  header: React.ReactNode
  checkoutHeader: React.ReactNode
  footer: React.ReactNode
  announcement?: React.ReactNode
  children: React.ReactNode
}) {
  const pathname = usePathname() || '/'

  if (pathname.startsWith('/admin')) {
    return <MotionConfig reducedMotion="user">{children}</MotionConfig>
  }

  const isCheckout = pathname.startsWith('/checkout')

  return (
    <MotionConfig reducedMotion="user">
      <a
        href="#contenu"
        className="sr-only z-[100] rounded-lg bg-ink-900 px-4 py-2 text-sm text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Aller au contenu
      </a>
      {!isCheckout && announcement}
      {isCheckout ? checkoutHeader : header}
      <main id="contenu" className="min-h-[60vh]">
        {children}
      </main>
      {!isCheckout && footer}
    </MotionConfig>
  )
}
