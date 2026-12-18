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
          'grid items-center gap-14 pb-12 pt-14 sm:pb-16 sm:pt-20 lg:gap-12 lg:pb-20 lg:pt-24',
          showcase.length > 0 && 'lg:grid-cols-[1.45fr_1fr]'
        )}
      >
        <div className="max-w-3xl">
          <Reveal>
            <h1 className="font-display text-display font-semibold text-ink-900">
              Vos abonnements premium,{' '}
              <span className="text-ink-900/35">payés en Mobile&nbsp;Money.</span>
            </h1>
          </Reveal>

          <Reveal delay={0.1}>
            <p className="mt-6 max-w-[33rem] text-[17px] leading-relaxed text-ink-900/60">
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
            <dl className="mt-12 grid max-w-xl divide-y divide-ink-900/[0.08] border-t border-ink-900/[0.08] sm:grid-cols-3 sm:divide-x sm:divide-y-0">
              {[
                ['Paiement', 'FedaPay'],
                ['Moyens', 'Mobile Money, carte'],
                ['Support', 'WhatsApp, 7j/7'],
              ].map(([k, v]) => (
                <div key={k} className="flex items-baseline justify-between gap-4 py-3 sm:block sm:px-5 sm:py-0 sm:pt-4 sm:first:pl-0">
                  <dt className="label">{k}</dt>
                  <dd className="text-sm font-medium leading-snug text-ink-900 sm:mt-0.5">{v}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>

        {showcase.length > 0 && (
          <div className="relative hidden lg:block">
            <PassStack products={showcase} />
          </div>
        )}
      </Container>
    </section>
  )
}
