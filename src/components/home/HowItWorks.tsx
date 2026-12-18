import { Mail, ShieldCheck, Zap, MousePointerClick, KeyRound, MessagesSquare } from 'lucide-react'
import { Container } from '@/components/ui/Container'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { Reveal } from '@/components/ui/Reveal'
import { WhatsAppIcon } from '@/components/icons/WhatsAppIcon'
import type { Product } from '@/types'

const COMMON = [
  {
    icon: MousePointerClick,
    title: 'Vous choisissez',
    text: 'Un service, une durée. Seule votre adresse email est demandée.',
  },
  {
    icon: ShieldCheck,
    title: 'Vous payez sur FedaPay',
    text: 'Mobile Money ou carte bancaire, sur la page sécurisée de FedaPay.',
  },
  {
    icon: KeyRound,
    title: 'FedaPay nous confirme',
    text: 'La commande est validée quand FedaPay confirme le paiement à nos serveurs, pas sur simple retour de page.',
  },
]

/**
 * Parcours d'achat puis les deux modes de livraison, avec la liste
 * réelle des services concernés par chacun.
 */
export function HowItWorks({ products }: { products: Product[] }) {
  const automatic = products.filter((p) => p.type === 'automatic').map((p) => p.title)
  const manual = products.filter((p) => p.type === 'manual').map((p) => p.title)

  const tracks = [
    {
      key: 'automatic',
      icon: Zap,
      label: 'Automatique',
      title: 'Livré par email',
      steps: ['Un compte est attribué depuis notre stock.', 'Vos identifiants arrivent par email, en général en quelques minutes.'],
      services: automatic,
      accent: 'text-brand-500',
      foot: { icon: Mail, text: 'Pensez à vérifier vos courriers indésirables.' },
    },
    {
      key: 'manual',
      icon: WhatsAppIcon,
      label: 'Accompagné',
      title: 'Activé sur WhatsApp',
      steps: [
        'Un lien WhatsApp pré-rempli avec votre commande apparaît sur la page de confirmation.',
        "Notre équipe active l'accès sur l'adresse email que vous avez indiquée.",
      ],
      services: manual,
      accent: 'text-whatsapp',
      foot: { icon: MessagesSquare, text: 'Le lien n’apparaît qu’après confirmation du paiement.' },
    },
  ]

  return (
    <section id="comment-ca-marche" className="bg-ink-950 py-20 text-white sm:py-28">
      <Container>
        <Reveal>
          <SectionHeading
            index="03"
            eyebrow="Fonctionnement"
            tone="dark"
            title={
              <>
                Choisir, payer, recevoir.
                <span className="text-white/35"> Rien d&apos;autre.</span>
              </>
            }
          />
        </Reveal>

        {/* Étapes communes */}
        <ol className="relative mt-14 grid gap-8 sm:grid-cols-3 sm:gap-6">
          <span className="absolute left-0 right-0 top-[19px] hidden h-px bg-white/10 sm:block" aria-hidden />
          {COMMON.map((step, i) => (
            <Reveal as="li" key={step.title} delay={i * 0.08} className="relative flex gap-4 sm:block">
              <span className="relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-ink-950 text-white">
                <step.icon className="h-4 w-4" aria-hidden />
              </span>
              <div className="sm:mt-6">
                <p className="font-mono text-micro uppercase text-white/40">Étape 0{i + 1}</p>
                <h3 className="mt-1.5 text-[17px] font-semibold">{step.title}</h3>
                <p className="mt-1.5 max-w-xs text-sm leading-relaxed text-white/55">{step.text}</p>
              </div>
            </Reveal>
          ))}
        </ol>

        {/* Bifurcation : deux modes de livraison */}
        <div className="mt-16 grid gap-4 lg:grid-cols-2">
          {tracks.map((track, i) => (
            <Reveal key={track.key} delay={i * 0.08} className="h-full">
              <article className="flex h-full flex-col rounded-3xl border border-white/10 bg-white/[0.03] p-6 sm:p-8">
                <div className="flex items-center justify-between">
                  <p className="font-mono text-micro uppercase text-white/45">Étape 04 · {track.label}</p>
                  <track.icon className={`h-5 w-5 ${track.accent}`} aria-hidden />
                </div>
                <h3 className="mt-4 font-display text-[28px] font-semibold tracking-tight">{track.title}</h3>
                <ol className="mt-5 space-y-3">
                  {track.steps.map((s, j) => (
                    <li key={s} className="flex gap-3 text-[15px] leading-relaxed text-white/70">
                      <span className="mt-[3px] flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-white/[0.07] font-mono text-[10px] text-white/60">
                        {j + 1}
                      </span>
                      {s}
                    </li>
                  ))}
                </ol>

                <div className="mt-auto pt-8">
                  {track.services.length > 0 && (
                    <>
                      <p className="font-mono text-micro uppercase text-white/35">Services concernés</p>
                      <ul className="mt-3 flex flex-wrap gap-1.5">
                        {track.services.map((name) => (
                          <li key={name} className="rounded-md border border-white/10 px-2 py-1 text-[13px] text-white/75">
                            {name}
                          </li>
                        ))}
                      </ul>
                    </>
                  )}
                  <p className="mt-5 flex items-center gap-2 border-t border-white/10 pt-4 text-[13px] text-white/45">
                    <track.foot.icon className="h-3.5 w-3.5 shrink-0" aria-hidden />
                    {track.foot.text}
                  </p>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  )
}
