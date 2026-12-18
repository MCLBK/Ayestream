import Link from 'next/link'
import { ArrowRight, ArrowDown } from 'lucide-react'
import { buttonVariants } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import { Reveal } from '@/components/ui/Reveal'
import { PassStack } from './PassStack'
import { cn } from '@/lib/utils'
import type { Product } from '@/types'

/** Choisit un pass par univers pour la pile du hero (puis complète) */
function pickShowcase(products: Product[]): Product[] {
  const picks: Product[] = []
  for (const category of ['ia', 'musique', 'streaming'] as const) {
    const p = products.find((x) => x.category === category)
    if (p) picks.push(p)
  }
  for (const p of products) {
    if (picks.length >= 3) break
    if (!picks.includes(p)) picks.push(p)
  }
  return picks.slice(0, 3)
}

/** Cinq noms de services, pris à tour de rôle dans chaque univers */
function serviceList(products: Product[]): string {
  const groups = (['streaming', 'musique', 'ia', 'autre'] as const).map((c) => products.filter((p) => p.category === c))
  const ordered: Product[] = []
  for (let i = 0; ordered.length < Math.min(5, products.length); i++) {
    for (const g of groups) if (g[i] && ordered.length < 5) ordered.push(g[i])
  }
  const names = ordered.map((p) => p.title.replace(/\s+(Premium|Standard|Plus|Pro)$/i, ''))
  if (names.length === 0) return 'Streaming, musique et intelligence artificielle.'
  return names.join(', ') + (products.length > 5 ? ' et plus encore.' : '.')
}

export function Hero({ products }: { products: Product[] }) {
  const showcase = pickShowcase(products)

  return (
    <section className="relative overflow-hidden border-b border-ink-900/[0.07] bg-surface-paper">
      <Container
        className={cn(
          'grid items-center gap-14 pb-16 pt-12 sm:pb-20 sm:pt-16 lg:gap-10 lg:pb-24 lg:pt-20',
          showcase.length > 0 && 'lg:grid-cols-[1.45fr_1fr]'
        )}
      >
        <div className="max-w-3xl">
          <Reveal>
            <p className="inline-flex items-center gap-2.5 rounded-full border border-ink-900/[0.08] bg-white py-1 pl-1.5 pr-3.5 text-[13px] text-ink-900/65 shadow-xs">
              <span className="flex h-5 items-center gap-1.5 rounded-full bg-ink-900 px-2 font-mono text-[10px] uppercase tracking-[0.1em] text-white">
                <span className="h-1.5 w-1.5 animate-signal rounded-full bg-brand-500" aria-hidden />
                {products.length > 0 ? `${products.length} services` : 'En ligne'}
              </span>
              Streaming · Musique · IA
            </p>
          </Reveal>

          <Reveal delay={0.05}>
            <h1 className="mt-7 font-display text-display font-semibold text-ink-900">
              Vos abonnements premium,{' '}
              <span className="text-ink-900/35">payés en Mobile&nbsp;Money.</span>
            </h1>
          </Reveal>

          <Reveal delay={0.1}>
            <p className="mt-6 max-w-[34rem] text-[17px] leading-relaxed text-ink-900/60 sm:text-lg">
              {serviceList(products)} Choisissez un service, payez via FedaPay&nbsp;: l&apos;accès arrive par
              email, ou s&apos;active avec vous sur WhatsApp.
            </p>
          </Reveal>

          <Reveal delay={0.15}>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link href="/offres" className={buttonVariants({ size: 'lg', className: 'sm:min-w-[200px]' })}>
                Choisir un accès
                <ArrowRight className="h-4 w-4" />
              </Link>
              <a href="#comment-ca-marche" className={buttonVariants({ variant: 'ghost', size: 'lg' })}>
                Comment ça marche
                <ArrowDown className="h-4 w-4" />
              </a>
            </div>
          </Reveal>

          <Reveal delay={0.2}>
            <dl className="mt-12 grid max-w-xl grid-cols-3 divide-x divide-ink-900/[0.08] border-y border-ink-900/[0.08]">
              {[
                ['Paiement', 'FedaPay'],
                ['Moyens', 'Mobile Money, carte'],
                ['Support', 'WhatsApp, 7j/7'],
              ].map(([k, v]) => (
                <div key={k} className="px-3 py-3.5 first:pl-0 sm:px-4">
                  <dt className="label-mono">{k}</dt>
                  <dd className="mt-1 text-[13px] font-medium leading-snug text-ink-900 sm:text-sm">{v}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>

        {showcase.length > 0 && (
          <div className="relative">
            <PassStack products={showcase} />
          </div>
        )}
      </Container>
    </section>
  )
}
