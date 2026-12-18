import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import { Logo } from './Logo'
import { WhatsAppIcon } from '@/components/icons/WhatsAppIcon'
import { Container } from '@/components/ui/Container'
import { UNIVERSES } from '@/lib/services'
import type { Settings } from '@/types'

type FooterSettings = Pick<Settings, 'site_name' | 'whatsapp_number' | 'logo_url'> | null

const linkClass = 'text-sm text-white/60 transition-colors hover:text-white'

export function Footer({ settings }: { settings: FooterSettings }) {
  const siteName = settings?.site_name || 'AyeStream'
  const whatsappNumber = settings?.whatsapp_number || process.env.NEXT_PUBLIC_WHATSAPP_NUMBER
  const supportEmail = process.env.SUPPORT_EMAIL || 'support@ayestream.com'

  return (
    <footer className="bg-ink-950 text-white">
      <Container className="pb-10 pt-16 sm:pt-20">
        <div className="grid gap-12 md:grid-cols-[1.3fr_1fr] lg:grid-cols-[1.5fr_1fr_1fr_1fr]">
          <div className="max-w-sm">
            <Logo siteName={siteName} logoUrl={settings?.logo_url} tone="dark" />
            <p className="mt-5 text-sm leading-relaxed text-white/55">
              Abonnements streaming, musique et intelligence artificielle, payés en Mobile Money ou par carte.
              Accès livré par email ou activé avec vous sur WhatsApp.
            </p>
          </div>

          <div>
            <h3 className="font-mono text-micro uppercase text-white/40">Catalogue</h3>
            <ul className="mt-5 space-y-3">
              {UNIVERSES.map((u) => (
                <li key={u.value}>
                  <Link href={`/offres?category=${u.value}`} className={linkClass}>
                    {u.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/offres" className={linkClass}>
                  Toutes les offres
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-mono text-micro uppercase text-white/40">Aide</h3>
            <ul className="mt-5 space-y-3">
              <li>
                <Link href="/#comment-ca-marche" className={linkClass}>
                  Comment ça marche
                </Link>
              </li>
              <li>
                <Link href="/#faq" className={linkClass}>
                  Questions fréquentes
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-mono text-micro uppercase text-white/40">Contact</h3>
            <ul className="mt-5 space-y-3">
              {whatsappNumber && (
                <li>
                  <a
                    href={`https://wa.me/${whatsappNumber}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group inline-flex items-center gap-2 text-sm text-white/60 transition-colors hover:text-white"
                  >
                    <WhatsAppIcon className="h-4 w-4 text-whatsapp" />
                    WhatsApp
                    <ArrowUpRight className="h-3 w-3 opacity-0 transition-opacity group-hover:opacity-100" />
                  </a>
                </li>
              )}
              <li>
                <a href={`mailto:${supportEmail}`} className={linkClass}>
                  {supportEmail}
                </a>
              </li>
              <li className="text-sm text-white/40">Support 7j/7</li>
            </ul>
          </div>
        </div>

        <div className="mt-16 flex flex-col gap-4 border-t border-white/10 pt-6 text-xs text-white/40 sm:flex-row sm:items-center sm:justify-between">
          <span>
            © {new Date().getFullYear()} {siteName}
          </span>
          <span className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-brand-500" aria-hidden />
            Paiements traités par FedaPay · Mobile Money &amp; carte bancaire
          </span>
        </div>
      </Container>
    </footer>
  )
}
