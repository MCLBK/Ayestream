'use client'

import { createContext, useContext, useTransition } from 'react'
import { useRouter, useSearchParams, usePathname } from 'next/navigation'
import { ArrowDownUp, Zap } from 'lucide-react'
import { WhatsAppIcon } from '@/components/icons/WhatsAppIcon'
import { cn } from '@/lib/utils'

export type CatalogCounts = { all: number } & Record<string, number>

const PendingContext = createContext(false)

/**
 * Coquille client du catalogue : porte la transition de navigation pour
 * atténuer la grille pendant le rechargement des résultats filtrés.
 */
export function CatalogShell({
  categories,
  counts,
  children,
}: {
  categories: { value: string; label: string }[]
  counts: CatalogCounts
  children: React.ReactNode
}) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [pending, startTransition] = useTransition()

  const category = searchParams.get('category') || 'all'
  const delivery = searchParams.get('livraison') || 'all'
  const sort = searchParams.get('tri') || 'recommande'

  function update(key: string, value: string, fallback: string) {
    const params = new URLSearchParams(searchParams.toString())
    if (value === fallback) params.delete(key)
    else params.set(key, value)
    const qs = params.toString()
    startTransition(() => router.push(qs ? `${pathname}?${qs}` : pathname, { scroll: false }))
  }

  const tabs = [{ value: 'all', label: 'Tout' }, ...categories]

  return (
    <PendingContext.Provider value={pending}>
      <div className="sticky top-16 z-30 -mx-5 border-b border-ink-900/[0.07] bg-surface-paper/90 px-5 backdrop-blur-xl sm:-mx-8 sm:px-8 lg:-mx-10 lg:px-10">
        <div className="flex flex-col gap-3 py-3 md:flex-row md:items-center md:justify-between">
          {/* Catégories */}
          <div role="tablist" aria-label="Catégories" className="-mx-1 flex gap-1 overflow-x-auto px-1 no-scrollbar">
            {tabs.map((tab) => {
              const active = category === tab.value
              return (
                <button
                  key={tab.value}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => update('category', tab.value, 'all')}
                  className={cn(
                    'flex h-10 shrink-0 items-center gap-2 rounded-xl px-3.5 text-sm font-medium transition-colors',
                    active ? 'bg-ink-900 text-white' : 'text-ink-900/60 hover:bg-ink-900/[0.05] hover:text-ink-900'
                  )}
                >
                  {tab.label}
                  <span className={cn('text-xs tabular', active ? 'text-white/55' : 'text-ink-900/35')}>
                    {counts[tab.value] ?? 0}
                  </span>
                </button>
              )
            })}
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            {/* Mode de livraison */}
            <div className="flex w-full rounded-xl sm:w-auto bg-ink-900/[0.05] p-1 md:flex-none" role="group" aria-label="Mode de livraison">
              {[
                { value: 'all', label: 'Tous', icon: null },
                { value: 'auto', label: 'Email', icon: Zap },
                { value: 'whatsapp', label: 'WhatsApp', icon: WhatsAppIcon },
              ].map((opt) => {
                const active = delivery === opt.value
                return (
                  <button
                    key={opt.value}
                    type="button"
                    aria-pressed={active}
                    onClick={() => update('livraison', opt.value, 'all')}
                    className={cn(
                      'flex h-8 flex-1 items-center justify-center gap-1.5 rounded-lg px-3 text-[13px] font-medium transition-all md:flex-none',
                      active ? 'bg-white text-ink-900 shadow-xs' : 'text-ink-900/55 hover:text-ink-900'
                    )}
                  >
                    {opt.icon && <opt.icon className="h-3.5 w-3.5" aria-hidden />}
                    {opt.label}
                  </button>
                )
              })}
            </div>

            {/* Tri */}
            <label className="relative flex h-10 w-full items-center sm:w-auto">
              <span className="sr-only">Trier les offres</span>
              <ArrowDownUp className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-ink-900/45" aria-hidden />
              <select
                value={sort}
                onChange={(e) => update('tri', e.target.value, 'recommande')}
                className="h-10 w-full cursor-pointer appearance-none rounded-xl sm:w-auto border border-ink-900/[0.1] bg-white pl-8 pr-3 text-[13px] font-medium text-ink-900 hover:border-ink-900/25 focus:outline-none focus:ring-2 focus:ring-brand-500/30"
              >
                <option value="recommande">Recommandé</option>
                <option value="prix-asc">Prix croissant</option>
                <option value="prix-desc">Prix décroissant</option>
              </select>
            </label>
          </div>
        </div>
        {pending && <div className="absolute inset-x-0 bottom-0 h-px overflow-hidden"><div className="h-full w-1/3 animate-progress bg-brand-500" /></div>}
      </div>

      {children}
    </PendingContext.Provider>
  )
}

/** Zone de résultats atténuée pendant le chargement d'un nouveau filtre */
export function CatalogResults({ children }: { children: React.ReactNode }) {
  const pending = useContext(PendingContext)
  return (
    <div aria-busy={pending} className={cn('transition-opacity duration-200', pending && 'pointer-events-none opacity-50')}>
      {children}
    </div>
  )
}
