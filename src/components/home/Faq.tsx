import { Plus } from 'lucide-react'
import { Container } from '@/components/ui/Container'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { Reveal } from '@/components/ui/Reveal'
import { WhatsAppIcon } from '@/components/icons/WhatsAppIcon'

/**
 * Questions fréquentes. Chaque réponse décrit le fonctionnement réel de
 * la plateforme (vérification FedaPay côté serveur, gestion du stock,
 * activation WhatsApp après paiement confirmé).
 */
const QUESTIONS = [
  {
    q: 'Comment mon paiement est-il vérifié ?',
    a: "Le paiement est traité par FedaPay. Votre commande n'est validée que lorsque FedaPay confirme la transaction directement à nos serveurs. Le simple retour sur notre site après le paiement ne suffit pas.",
  },
  {
    q: 'Quels moyens de paiement sont acceptés ?',
    a: 'Mobile Money et carte bancaire, via la page de paiement sécurisée de FedaPay. AyeStream ne voit ni ne conserve vos données bancaires.',
  },
  {
    q: 'En combien de temps vais-je recevoir mon accès ?',
    a: "Pour les services à livraison automatique, les identifiants sont envoyés par email dès la confirmation du paiement, en général en quelques minutes. Pour les services à activation accompagnée, un lien WhatsApp apparaît sur la page de confirmation : l'activation commence dès que vous nous écrivez.",
  },
  {
    q: "Je n'ai pas reçu l'email avec mes accès.",
    a: 'Vérifiez votre dossier de courriers indésirables. Si rien n’est arrivé après quelques minutes, contactez-nous sur WhatsApp en indiquant votre numéro de commande (format AYE-XXXXXX).',
  },
  {
    q: "Que se passe-t-il si un service n'est plus en stock ?",
    a: "Si aucun compte n'est disponible au moment où votre paiement est confirmé, votre commande est automatiquement signalée à notre équipe, qui la traite manuellement. Vous n'avez rien à refaire.",
  },
]

export function Faq({ whatsappNumber }: { whatsappNumber?: string | null }) {
  return (
    <section id="faq" className="py-20 sm:py-28">
      <Container className="grid gap-10 lg:grid-cols-[1fr_1.6fr] lg:gap-16">
        <Reveal>
          <SectionHeading
            index="04"
            eyebrow="Questions"
            title="Ce qu'on nous demande avant d'acheter."
          />
          {whatsappNumber && (
            <a
              href={`https://wa.me/${whatsappNumber}`}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-ink-900 underline decoration-ink-900/20 underline-offset-4 transition-colors hover:decoration-ink-900"
            >
              <WhatsAppIcon className="h-4 w-4 text-whatsapp-dark" />
              Une autre question ? Écrivez-nous
            </a>
          )}
        </Reveal>

        <div className="border-t border-ink-900/10">
          {QUESTIONS.map((item, i) => (
            <Reveal key={item.q} delay={i * 0.04}>
              <details className="group border-b border-ink-900/10 [&_summary::-webkit-details-marker]:hidden">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-[16px] font-medium text-ink-900 sm:text-[17px]">
                  {item.q}
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-ink-900/10 transition-[transform,background-color] duration-300 group-open:rotate-45 group-open:bg-ink-900 group-open:text-white">
                    <Plus className="h-4 w-4" aria-hidden />
                  </span>
                </summary>
                <p className="-mt-1 max-w-2xl pb-6 pr-12 text-[15px] leading-relaxed text-ink-900/60">{item.a}</p>
              </details>
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  )
}
