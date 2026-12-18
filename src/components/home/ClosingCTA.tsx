import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { Container } from '@/components/ui/Container'
import { Reveal } from '@/components/ui/Reveal'
import { buttonVariants } from '@/components/ui/Button'
import { WhatsAppIcon } from '@/components/icons/WhatsAppIcon'

export function ClosingCTA({ whatsappNumber }: { whatsappNumber?: string | null }) {
  const number = whatsappNumber || process.env.NEXT_PUBLIC_WHATSAPP_NUMBER

  return (
    <section className="pb-20 sm:pb-28">
      <Container>
        <Reveal>
          <div className="border-t border-ink-900/10 pt-14 sm:pt-16">
            <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-xl">
                <h2 className="font-display text-title font-semibold text-ink-900">Trouvez l&apos;accès qu&apos;il vous faut.</h2>
                <p className="mt-4 text-base leading-relaxed text-ink-900/60">
                  Choisissez votre service, payez en Mobile Money ou par carte, et suivez votre commande en direct
                  jusqu&apos;à la livraison.
                </p>
              </div>
              <div className="flex flex-col gap-3 sm:flex-row">
                <Link href="/offres" className={buttonVariants({ size: 'lg' })}>
                  Voir les offres
                  <ArrowRight className="h-4 w-4" />
                </Link>
                {number && (
                  <a
                    href={`https://wa.me/${number}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={buttonVariants({ variant: 'outline', size: 'lg' })}
                  >
                    <WhatsAppIcon className="h-4 w-4 text-whatsapp-dark" />
                    Nous écrire
                  </a>
                )}
              </div>
            </div>
          </div>
        </Reveal>
      </Container>
    </section>
  )
}
