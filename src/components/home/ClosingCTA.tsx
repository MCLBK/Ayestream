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
          <div className="relative overflow-hidden rounded-3xl border border-ink-900/[0.08] bg-white px-6 py-12 shadow-xs sm:px-12 sm:py-16">
            {/* Rail vert : le "signal" AyeStream, seul accent de couleur du bloc */}
            <span className="absolute inset-y-0 left-0 w-1 bg-brand-500" aria-hidden />
            <div className="flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
              <div className="max-w-xl">
                <h2 className="font-display text-title font-semibold text-ink-900">Prêt à lancer votre accès&nbsp;?</h2>
                <p className="mt-4 text-[17px] leading-relaxed text-ink-900/60">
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
