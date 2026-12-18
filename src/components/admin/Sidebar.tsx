'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { usePathname, useRouter } from 'next/navigation'
import { AnimatePresence, motion } from 'framer-motion'
import {
  LayoutDashboard,
  Package,
  KeyRound,
  ShoppingCart,
  Palette,
  BarChart3,
  LogOut,
  ExternalLink,
  Menu,
  X,
  Loader2,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { ToastProvider } from '@/components/ui/Toast'

const NAV_GROUPS = [
  {
    label: 'Activité',
    items: [
      { href: '/admin', label: 'Tableau de bord', icon: LayoutDashboard },
      { href: '/admin/commandes', label: 'Commandes', icon: ShoppingCart },
      { href: '/admin/stats', label: 'Statistiques', icon: BarChart3 },
    ],
  },
  {
    label: 'Catalogue',
    items: [
      { href: '/admin/produits', label: 'Produits', icon: Package },
      { href: '/admin/comptes', label: 'Stock de comptes', icon: KeyRound },
    ],
  },
  {
    label: 'Réglages',
    items: [{ href: '/admin/branding', label: 'Branding', icon: Palette }],
  },
]

const ALL_ITEMS = NAV_GROUPS.flatMap((g) => g.items)

function isActive(pathname: string, href: string) {
  return href === '/admin' ? pathname === '/admin' : pathname.startsWith(href)
}

/**
 * Coquille du back-office : barre latérale sombre (desktop), barre
 * supérieure + tiroir (mobile/tablette), profil et déconnexion.
 */
export function AdminShell({ email, children }: { email: string | null; children: React.ReactNode }) {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const current = ALL_ITEMS.find((i) => isActive(pathname, i.href))

  useEffect(() => setOpen(false), [pathname])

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
    <ToastProvider>
      <div className="min-h-screen bg-surface-muted lg:flex">
        {/* Desktop */}
        <aside className="sticky top-0 hidden h-screen w-64 shrink-0 lg:block">
          <SidebarContent pathname={pathname} email={email} />
        </aside>

        {/* Mobile : barre supérieure */}
        <div className="sticky top-0 z-40 flex h-14 items-center justify-between border-b border-ink-900/[0.07] bg-white/90 px-4 backdrop-blur-xl lg:hidden">
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-label="Ouvrir la navigation"
            aria-expanded={open}
            className="-ml-2 flex h-10 w-10 items-center justify-center rounded-xl text-ink-900 hover:bg-ink-900/5"
          >
            <Menu className="h-5 w-5" />
          </button>
          <p className="text-sm font-semibold text-ink-900">{current?.label || 'Administration'}</p>
          <Link
            href="/"
            target="_blank"
            aria-label="Voir le site"
            className="-mr-2 flex h-10 w-10 items-center justify-center rounded-xl text-ink-900/60 hover:bg-ink-900/5"
          >
            <ExternalLink className="h-4 w-4" />
          </Link>
        </div>

        <AnimatePresence>
          {open && (
            <div className="fixed inset-0 z-50 lg:hidden">
              <motion.div
                className="absolute inset-0 bg-ink-950/50"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setOpen(false)}
              />
              <motion.aside
                className="absolute inset-y-0 left-0 w-[min(18rem,86vw)]"
                initial={{ x: '-100%' }}
                animate={{ x: 0 }}
                exit={{ x: '-100%' }}
                transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              >
                <SidebarContent pathname={pathname} email={email} onClose={() => setOpen(false)} />
              </motion.aside>
            </div>
          )}
        </AnimatePresence>

        <main className="min-w-0 flex-1">
          <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8 lg:px-10 lg:py-10">{children}</div>
        </main>
      </div>
    </ToastProvider>
  )
}

function SidebarContent({ pathname, email, onClose }: { pathname: string; email: string | null; onClose?: () => void }) {
  const router = useRouter()
  const [loggingOut, setLoggingOut] = useState(false)

  async function handleLogout() {
    setLoggingOut(true)
    try {
      await fetch('/api/admin/logout', { method: 'POST' })
    } finally {
      router.push('/admin/login')
      router.refresh()
    }
  }

  return (
    <div className="flex h-full flex-col bg-ink-950 text-white">
      <div className="flex h-16 items-center justify-between px-5">
        <Link href="/admin" className="flex items-center gap-2">
          <Image src="/branding/ayestream-icon-192.png" alt="" width={24} height={24} />
          <span className="font-display text-[15px] font-semibold tracking-tight">AyeStream</span>
          <span className="rounded border border-white/15 px-1.5 py-px font-mono text-[10px] uppercase tracking-wider text-white/50">
            Admin
          </span>
        </Link>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer la navigation"
            className="-mr-2 flex h-10 w-10 items-center justify-center rounded-xl text-white/60 hover:bg-white/10"
          >
            <X className="h-5 w-5" />
          </button>
        )}
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4" aria-label="Back-office">
        {NAV_GROUPS.map((group) => (
          <div key={group.label} className="mb-6">
            <p className="px-3 pb-2 font-mono text-[10px] uppercase tracking-[0.12em] text-white/35">{group.label}</p>
            <ul className="space-y-0.5">
              {group.items.map((item) => {
                const active = isActive(pathname, item.href)
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={active ? 'page' : undefined}
                      className={cn(
                        'relative flex h-10 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors',
                        active ? 'bg-white/[0.08] text-white' : 'text-white/55 hover:bg-white/[0.04] hover:text-white'
                      )}
                    >
                      {active && <span className="absolute -left-3 top-2 bottom-2 w-[3px] rounded-r bg-brand-500" aria-hidden />}
                      <item.icon className="h-4 w-4 shrink-0" aria-hidden />
                      {item.label}
                    </Link>
                  </li>
                )
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="border-t border-white/10 p-3">
        <Link
          href="/"
          target="_blank"
          className="flex h-10 items-center gap-3 rounded-lg px-3 text-sm font-medium text-white/55 hover:bg-white/[0.04] hover:text-white"
        >
          <ExternalLink className="h-4 w-4" aria-hidden />
          Voir le site
        </Link>
        <div className="mt-2 flex items-center gap-3 rounded-xl bg-white/[0.04] p-2.5">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-500 font-display text-sm font-semibold uppercase text-brand-fg">
            {(email || 'A').charAt(0)}
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-xs text-white/40">Connecté</p>
            <p className="truncate text-[13px] font-medium text-white/85" title={email || undefined}>
              {email || 'Administrateur'}
            </p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            aria-label="Se déconnecter"
            title="Se déconnecter"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-white/50 transition-colors hover:bg-danger-500/15 hover:text-danger-500"
          >
            {loggingOut ? <Loader2 className="h-4 w-4 animate-spin" /> : <LogOut className="h-4 w-4" />}
          </button>
        </div>
      </div>
    </div>
  )
}
