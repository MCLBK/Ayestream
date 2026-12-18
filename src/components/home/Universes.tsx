import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { Container } from '@/components/ui/Container'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { Reveal } from '@/components/ui/Reveal'
import { UNIVERSES } from '@/lib/services'
import { formatAmount } from '@/lib/utils'
import type { Product } from '@/types'

/**
 * Index des trois univers, composé comme une table des matières :
 * chaque ligne donne le nombre d'offres, les services et le prix
 * d'entrée — calculés à partir du catalogue réel.
 */
export function Universes({ products }: { products: Product[] }) {
  const rows = UNIVERSES.map((u) => {
    const items = products.filter((p) => p.category === u.value)
    return {
      ...u,
      count: items.length,
      from: items.length ? Math.min(...items.map((p) => p.price)) : null,
      names: items.map((p) => p.title),
    }
  })

  return (
    <section className="py-20 sm:py-28">
      <Container>
        <div className="grid gap-10 lg:grid-cols-[1fr_2fr] lg:gap-16">
          <Reveal>
            <SectionHeading
              index="01"
              eyebrow="Univers"
              title="Trois univers, un seul paiement."
              description="Parcourez par usage : regarder, écouter, travailler avec l'IA."
            />
          </Reveal>

          <ul className="border-t border-ink-900/10">
            {rows.map((row, i) => (
              <Reveal as="li" key={row.value} delay={i * 0.06} className="border-b border-ink-900/10">
                <Link
                  href={`/offres?category=${row.value}`}
                  className="group grid grid-cols-[auto_1fr_auto] items-start gap-x-4 gap-y-1 py-6 transition-colors sm:grid-cols-[3rem_1fr_auto_auto] sm:items-center sm:gap-x-6 sm:py-8"
                >
                  <span className="pt-2 font-mono text-micro text-ink-900/35 sm:pt-0">0{i + 1}</span>
                  <span className="min-w-0">
                    <span className="block font-display text-[26px] font-semibold leading-tight tracking-tight text-ink-900 transition-transform duration-300 ease-out group-hover:translate-x-1 sm:text-[34px]">
                      {row.label}
                    </span>
                    <span className="mt-1.5 block truncate text-sm text-ink-900/50">
                      {row.names.length ? row.names.join(' · ') : row.line}
                    </span>
                  </span>
                  <span className="col-start-2 text-sm text-ink-900/60 sm:col-start-auto sm:text-right">
                    {row.from !== null ? (
                      <>
                        <span className="text-ink-900/45">dès </span>
                        <span className="font-semibold tabular text-ink-900">{formatAmount(row.from)} FCFA</span>
                        <span className="block font-mono text-micro uppercase text-ink-900/35">
                          {row.count} offre{row.count > 1 ? 's' : ''}
                        </span>
                      </>
                    ) : (
                      <span className="text-ink-900/40">Bientôt disponible</span>
                    )}
                  </span>
                  <span
                    className="col-start-3 row-start-1 flex h-11 w-11 items-center justify-center rounded-full border border-ink-900/10 text-ink-900 transition-colors duration-200 group-hover:border-ink-900 group-hover:bg-ink-900 group-hover:text-white sm:col-start-auto sm:row-start-auto"
                    aria-hidden
                  >
                    <ArrowRight className="h-4 w-4" />
                  </span>
                </Link>
              </Reveal>
            ))}
          </ul>
        </div>
      </Container>
    </section>
  )
}
