'use client'

import { Suspense, useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname, useSearchParams } from 'next/navigation'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, Menu, X, Lock, ChevronLeft } from 'lucide-react'
import { Logo } from './Logo'
import { buttonVariants } from '@/components/ui/Button'
import { WhatsAppIcon } from '@/components/icons/WhatsAppIcon'
import { UNIVERSES } from '@/lib/services'
import { cn } from '@/lib/utils'
import type { Settings } from '@/types'

type HeaderSettings = Pick<Settings, 'site_name' | 'logo_url' | 'whatsapp_number'> | null

const NAV = [
  ...UNIVERSES.map((u) => ({ href: `/offres?category=${u.value}`, label: u.value === 'ia' ? 'IA' : u.label, category: u.value as string })),
  { href: '/#comment-ca-marche', label: 'Comment ça marche', category: null },
]

export function Header({ settings }: { settings: HeaderSettings }) {
  // useSearchParams exige une frontière Suspense pour le rendu statique
  return (
    <Suspense fallback={<HeaderView settings={settings} activeCategory={null} />}>
      <HeaderWithParams settings={settings} />
    </Suspense>
  )
}

function HeaderWithParams({ settings }: { settings: HeaderSettings }) {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const activeCategory = pathname === '/offres' ? searchParams.get('category') : null
  return <HeaderView settings={settings} activeCategory={activeCategory} />
}

function HeaderView({ settings, activeCategory }: { settings: HeaderSettings; activeCategory: string | null }) {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const pathname = usePathname()
  const siteName = settings?.site_name || 'AyeStream'
  const whatsapp = settings?.whatsapp_number || process.env.NEXT_PUBLIC_WHATSAPP_NUMBER

  // Ferme le menu mobile à chaque navigation
  useEffect(() => setOpen(false), [pathname, activeCategory])

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (!open) return
    const { overflow } = document.body.style
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = overflow
      window.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <header
      className={cn(
        'sticky top-0 z-50 transition-[background-color,border-color,backdrop-filter] duration-300',
        // Pas de backdrop-filter quand le menu est ouvert : il ferait du header
        // le bloc conteneur du menu en position fixe (menu écrasé à 64px).
        open
          ? 'border-b border-ink-900/[0.07] bg-surface-paper'
          : scrolled
            ? 'border-b border-ink-900/[0.07] bg-surface-paper/85 backdrop-blur-xl backdrop-saturate-150'
            : 'border-b border-transparent bg-surface-paper'
      )}
    >
      <div className="mx-auto flex h-16 max-w-content items-center justify-between gap-6 px-5 sm:px-8 lg:px-10">
        <Link href="/" aria-label={`${siteName} — accueil`} className="rounded-lg">
          <Logo siteName={siteName} logoUrl={settings?.logo_url} />
        </Link>

        <nav aria-label="Navigation principale" className="hidden items-center gap-1 lg:flex">
          {NAV.map((item) => {
            const active = item.category !== null && activeCategory === item.category
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'relative rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                  active ? 'text-ink-900' : 'text-ink-900/60 hover:text-ink-900'
                )}
              >
                {item.label}
                {active && (
                  <motion.span
                    layoutId="nav-signal"
                    className="absolute -bottom-[13px] left-3 right-3 h-[2px] rounded-full bg-brand-500"
                  />
                )}
              </Link>
            )
          })}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/offres"
            className={cn(
              buttonVariants({ variant: 'secondary', size: 'sm' }),
              'hidden sm:inline-flex',
              pathname === '/offres' && !activeCategory && 'ring-2 ring-brand-500/40'
            )}
          >
            Toutes les offres
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
          <button
            type="button"
            aria-label={open ? 'Fermer le menu' : 'Ouvrir le menu'}
            aria-expanded={open}
            aria-controls="menu-mobile"
            onClick={() => setOpen((v) => !v)}
            className="-mr-2 flex h-11 w-11 items-center justify-center rounded-xl text-ink-900 transition-colors hover:bg-ink-900/5 lg:hidden"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            id="menu-mobile"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-x-0 bottom-0 top-16 overflow-y-auto bg-surface-paper lg:hidden"
          >
            <nav aria-label="Menu mobile" className="flex min-h-full flex-col px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-4 sm:px-8">
              <p className="label-mono px-1">Catalogue</p>
              <ul className="mt-2 divide-y divide-ink-900/[0.07] border-y border-ink-900/[0.07]">
                {UNIVERSES.map((u, i) => (
                  <li key={u.value}>
                    <Link
                      href={`/offres?category=${u.value}`}
                      className="group flex items-center gap-4 py-4"
                    >
                      <span className="font-mono text-micro text-ink-900/35">0{i + 1}</span>
                      <span className="flex-1">
                        <span className="block font-display text-[22px] font-semibold tracking-tight text-ink-900">
                          {u.label}
                        </span>
                        <span className="mt-0.5 block text-[13px] text-ink-900/50">{u.line}</span>
                      </span>
                      <ArrowRight className="h-4 w-4 text-ink-900/30 transition-transform group-active:translate-x-1" />
                    </Link>
                  </li>
                ))}
              </ul>
              <Link href="/#comment-ca-marche" className="mt-2 py-3 text-[15px] font-medium text-ink-900/70">
                Comment ça marche
              </Link>
              <Link href="/#faq" className="py-3 text-[15px] font-medium text-ink-900/70">
                Questions fréquentes
              </Link>

              <div className="mt-auto space-y-2 pt-8">
                <Link href="/offres" className={buttonVariants({ size: 'lg', className: 'w-full' })}>
                  Voir toutes les offres
                  <ArrowRight className="h-4 w-4" />
                </Link>
                {whatsapp && (
                  <a
                    href={`https://wa.me/${whatsapp}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={buttonVariants({ variant: 'outline', size: 'lg', className: 'w-full' })}
                  >
                    <WhatsAppIcon className="h-4 w-4 text-whatsapp-dark" />
                    Poser une question
                  </a>
                )}
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}

/** En-tête épuré du tunnel de paiement : aucune distraction, repères de sécurité */
export function CheckoutHeader({ settings }: { settings: HeaderSettings }) {
  const siteName = settings?.site_name || 'AyeStream'
  return (
    <header className="border-b border-ink-900/[0.07] bg-surface-paper">
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-4 px-5 sm:px-8">
        <Link
          href="/offres"
          className="-ml-2 inline-flex items-center gap-1 rounded-lg px-2 py-2 text-sm font-medium text-ink-900/55 hover:text-ink-900"
        >
          <ChevronLeft className="h-4 w-4" />
          <span className="hidden sm:inline">Retour aux offres</span>
          <span className="sm:hidden">Retour</span>
        </Link>
        <Link href="/" aria-label={`${siteName} — accueil`}>
          <Logo siteName={siteName} logoUrl={settings?.logo_url} size="sm" />
        </Link>
        <span className="inline-flex items-center gap-1.5 text-[13px] font-medium text-ink-900/55">
          <Lock className="h-3.5 w-3.5 text-brand-600" />
          <span className="hidden sm:inline">Paiement sécurisé</span>
          <span className="sm:hidden">Sécurisé</span>
        </span>
      </div>
    </header>
  )
}
