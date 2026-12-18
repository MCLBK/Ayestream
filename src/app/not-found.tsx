import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { buttonVariants } from '@/components/ui/Button'

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-start justify-center px-5 py-20 sm:px-8">
      <p className="font-mono text-micro uppercase text-ink-900/45">Erreur 404</p>
      <h1 className="mt-4 font-display text-title font-semibold text-ink-900">
        Cette page n&apos;existe pas <span className="text-ink-900/35">ou n&apos;est plus disponible.</span>
      </h1>
      <p className="mt-4 text-[15px] leading-relaxed text-ink-900/60">
        L&apos;offre a peut-être été retirée du catalogue. Les autres accès vous attendent.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/offres" className={buttonVariants({ size: 'lg' })}>
          Voir les offres
          <ArrowRight className="h-4 w-4" />
        </Link>
        <Link href="/" className={buttonVariants({ variant: 'ghost', size: 'lg' })}>
          Accueil
        </Link>
      </div>
    </div>
  )
}
