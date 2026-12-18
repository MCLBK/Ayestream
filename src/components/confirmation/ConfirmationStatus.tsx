'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Check,
  Copy,
  Mail,
  XCircle,
  AlertTriangle,
  RotateCcw,
  ArrowRight,
  Loader2,
  Hourglass,
  Info,
} from 'lucide-react'
import { WhatsAppIcon } from '@/components/icons/WhatsAppIcon'
import { buttonVariants } from '@/components/ui/Button'
import { formatPrice, cn } from '@/lib/utils'

interface OrderStatus {
  id: string
  order_number: string
  product_title: string
  product_price: number
  product_type: 'automatic' | 'manual'
  payment_status: 'pending' | 'paid' | 'failed' | 'cancelled' | 'refunded'
  fulfillment_status: string
  whatsapp_link: string | null
  activation_email: string | null
}

type View = 'pending' | 'preparing' | 'delivered' | 'whatsapp' | 'issue' | 'failed' | 'refunded'

/** Vue dérivée UNIQUEMENT des statuts enregistrés côté serveur */
function deriveView(o: OrderStatus): View {
  if (o.payment_status === 'pending') return 'pending'
  if (o.payment_status === 'failed' || o.payment_status === 'cancelled') return 'failed'
  if (o.payment_status === 'refunded') return 'refunded'
  // payment_status === 'paid'
  if (o.fulfillment_status === 'failed') return 'issue'
  if (o.product_type === 'automatic') return o.fulfillment_status === 'delivered' ? 'delivered' : 'preparing'
  return o.whatsapp_link ? 'whatsapp' : 'preparing'
}

const POLL_FAST_MS = 3000
const POLL_SLOW_MS = 10000
const POLL_SLOW_AFTER_MS = 2 * 60 * 1000
const POLL_STOP_AFTER_MS = 15 * 60 * 1000
const HELP_AFTER_MS = 90 * 1000

export function ConfirmationStatus({
  initialOrder,
  redirectHint,
  supportNumber,
}: {
  initialOrder: OrderStatus
  redirectHint: string | null
  supportNumber: string | null
}) {
  const [order, setOrder] = useState(initialOrder)
  const [elapsed, setElapsed] = useState(0)
  const [stopped, setStopped] = useState(false)
  const startedAt = useRef(Date.now())
  const view = deriveView(order)
  const shouldPoll = view === 'pending' || view === 'preparing'

  useEffect(() => {
    // Tant que le webhook FedaPay n'a pas confirmé le paiement (ou que la
    // livraison est en préparation), on relit périodiquement le statut réel.
    if (!shouldPoll || stopped) return
    let timer: ReturnType<typeof setTimeout>
    let cancelled = false

    const tick = async () => {
      const age = Date.now() - startedAt.current
      setElapsed(age)
      if (age > POLL_STOP_AFTER_MS) {
        setStopped(true)
        return
      }
      try {
        const res = await fetch(`/api/orders/${order.id}`, { cache: 'no-store' })
        if (res.ok && !cancelled) {
          const data = await res.json()
          setOrder(data.order)
        }
      } catch {
        // silencieux — on retentera au prochain intervalle
      }
      if (!cancelled) timer = setTimeout(tick, age > POLL_SLOW_AFTER_MS ? POLL_SLOW_MS : POLL_FAST_MS)
    }

    timer = setTimeout(tick, POLL_FAST_MS)
    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  }, [order.id, shouldPoll, stopped])

  function resumePolling() {
    startedAt.current = Date.now()
    setElapsed(0)
    setStopped(false)
  }

  const support = supportNumber
    ? `https://wa.me/${supportNumber}?text=${encodeURIComponent(`Bonjour AyeStream, j'ai une question sur ma commande ${order.order_number}.`)}`
    : null

  return (
    <div>
      <div className="overflow-hidden rounded-3xl border border-ink-900/[0.08] bg-white shadow-soft [--notch-bg:#FAFAF8]">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={view}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="px-6 pb-7 pt-8 sm:px-8 sm:pt-10"
            aria-live="polite"
          >
            <StatusHead view={view} order={order} redirectHint={redirectHint} />
          </motion.div>
        </AnimatePresence>

        <Progress view={view} />

        <div className="perforation" aria-hidden />

        <dl className="grid grid-cols-2 gap-x-6 gap-y-4 px-6 py-6 text-sm sm:px-8">
          <div className="col-span-2 flex items-start justify-between gap-4">
            <div className="min-w-0">
              <dt className="label-mono">Commande</dt>
              <dd className="mt-1 font-mono text-[15px] font-medium tracking-wide text-ink-900">{order.order_number}</dd>
            </div>
            <CopyButton value={order.order_number} />
          </div>
          <div className="min-w-0">
            <dt className="label-mono">Produit</dt>
            <dd className="mt-1 truncate font-medium text-ink-900">{order.product_title}</dd>
          </div>
          <div>
            <dt className="label-mono">Montant</dt>
            <dd className="mt-1 font-medium tabular text-ink-900">{formatPrice(order.product_price)}</dd>
          </div>
          {order.product_type === 'manual' && order.activation_email && (
            <div className="col-span-2 min-w-0">
              <dt className="label-mono">Compte à activer</dt>
              <dd className="mt-1 truncate text-ink-900">{order.activation_email}</dd>
            </div>
          )}
        </dl>

        <ActionArea view={view} order={order} support={support} />
      </div>

      {/* Aide contextuelle */}
      {view === 'pending' && (elapsed > HELP_AFTER_MS || stopped || redirectHint === 'declined' || redirectHint === 'canceled' || redirectHint === 'cancelled') && (
        <div className="mt-4 rounded-2xl border border-ink-900/[0.08] bg-white p-5 text-sm leading-relaxed text-ink-900/65">
          <p className="flex items-center gap-2 font-semibold text-ink-900">
            <Info className="h-4 w-4 text-ink-900/45" aria-hidden />
            La confirmation tarde ?
          </p>
          <p className="mt-2">
            Si vous avez fermé la page FedaPay ou si le paiement n&apos;a pas abouti, cette commande restera en attente :
            vous pouvez simplement repasser commande. Si vous avez été débité, contactez-nous avec le numéro{' '}
            <span className="font-mono text-ink-900">{order.order_number}</span>.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {stopped && (
              <button type="button" onClick={resumePolling} className={buttonVariants({ variant: 'outline', size: 'sm' })}>
                <RotateCcw className="h-3.5 w-3.5" />
                Vérifier à nouveau
              </button>
            )}
            <Link href="/offres" className={buttonVariants({ variant: 'outline', size: 'sm' })}>
              Repasser commande
            </Link>
            {support && (
              <a href={support} target="_blank" rel="noopener noreferrer" className={buttonVariants({ variant: 'ghost', size: 'sm' })}>
                <WhatsAppIcon className="h-3.5 w-3.5 text-whatsapp-dark" />
                Support
              </a>
            )}
          </div>
        </div>
      )}

      <div className="mt-6 flex items-center justify-between gap-4 text-sm">
        {shouldPoll && !stopped ? (
          <span className="inline-flex items-center gap-2 text-ink-900/45">
            <span className="h-1.5 w-1.5 animate-signal rounded-full bg-brand-500" aria-hidden />
            Mise à jour automatique
          </span>
        ) : (
          <span />
        )}
        <Link href="/offres" className="group inline-flex items-center gap-1.5 font-medium text-ink-900/60 hover:text-ink-900">
          Continuer mes achats
          <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
        </Link>
      </div>
    </div>
  )
}

function StatusIcon({ view }: { view: View }) {
  const base = 'flex h-12 w-12 items-center justify-center rounded-2xl'
  switch (view) {
    case 'pending':
      return (
        <span className={cn(base, 'bg-ink-900 text-white')}>
          <Loader2 className="h-5 w-5 animate-spin" />
        </span>
      )
    case 'preparing':
      return (
        <span className={cn(base, 'bg-brand-50 text-brand-700')}>
          <Hourglass className="h-5 w-5" />
        </span>
      )
    case 'delivered':
      return (
        <span className={cn(base, 'bg-brand-500 text-brand-fg')}>
          <Check className="h-6 w-6" strokeWidth={2.5} />
        </span>
      )
    case 'whatsapp':
      return (
        <span className={cn(base, 'bg-whatsapp text-white')}>
          <WhatsAppIcon className="h-6 w-6" />
        </span>
      )
    case 'issue':
      return (
        <span className={cn(base, 'bg-warn-50 text-warn-700')}>
          <AlertTriangle className="h-5 w-5" />
        </span>
      )
    case 'failed':
      return (
        <span className={cn(base, 'bg-danger-50 text-danger-500')}>
          <XCircle className="h-5 w-5" />
        </span>
      )
    case 'refunded':
      return (
        <span className={cn(base, 'bg-surface-muted text-ink-900/70')}>
          <RotateCcw className="h-5 w-5" />
        </span>
      )
  }
}

function StatusHead({ view, order, redirectHint }: { view: View; order: OrderStatus; redirectHint: string | null }) {
  const copy: Record<View, { eyebrow: string; title: string; text: React.ReactNode }> = {
    pending: {
      eyebrow: 'En attente de confirmation',
      title: 'Nous vérifions votre paiement',
      text:
        redirectHint === 'approved'
          ? "FedaPay indique que le paiement a été accepté. Nous attendons sa confirmation officielle, ce qui prend généralement quelques secondes."
          : redirectHint
            ? "FedaPay indique que le paiement n'a peut-être pas abouti. Tant que nous n'avons pas de confirmation, la commande reste en attente."
            : 'La commande sera validée dès que FedaPay nous confirmera la transaction. Vous pouvez garder cette page ouverte.',
    },
    preparing: {
      eyebrow: 'Paiement confirmé',
      title: order.product_type === 'automatic' ? 'Vos accès sont en préparation' : 'Votre lien d’activation arrive',
      text:
        order.product_type === 'automatic'
          ? 'Le paiement est confirmé. Vos identifiants vont être envoyés par email dans un instant.'
          : 'Le paiement est confirmé. Le lien WhatsApp pour activer votre accès apparaîtra ici dans un instant.',
    },
    delivered: {
      eyebrow: 'Livré',
      title: 'Vos accès sont dans votre boîte mail',
      text: 'Les identifiants ont été envoyés à l’adresse indiquée lors de la commande. Pensez à vérifier vos courriers indésirables.',
    },
    whatsapp: {
      eyebrow: 'Paiement confirmé',
      title: 'Dernière étape : l’activation',
      text: 'Ouvrez WhatsApp avec le message pré-rempli : il contient votre numéro de commande et l’adresse à activer. L’équipe s’occupe du reste.',
    },
    issue: {
      eyebrow: 'Paiement confirmé',
      title: 'Votre commande est entre les mains de l’équipe',
      text: 'Votre paiement est bien reçu, mais la livraison automatique n’a pas pu aboutir. La commande est signalée à notre équipe pour un traitement manuel ; contactez-nous pour accélérer.',
    },
    failed: {
      eyebrow: 'Paiement non confirmé',
      title: 'Le paiement n’a pas abouti',
      text: 'FedaPay n’a pas validé la transaction. Aucun accès n’a été délivré pour cette commande ; vous pouvez réessayer.',
    },
    refunded: {
      eyebrow: 'Remboursée',
      title: 'Cette commande a été remboursée',
      text: 'Le remboursement a été enregistré. Contactez-nous pour toute question.',
    },
  }
  const c = copy[view]

  return (
    <div>
      <StatusIcon view={view} />
      <p className="label-mono mt-6">{c.eyebrow}</p>
      <h1 className="mt-2 font-display text-[26px] font-semibold leading-tight tracking-[-0.03em] text-ink-900 sm:text-[30px]">
        {c.title}
      </h1>
      <p className="mt-3 text-[15px] leading-relaxed text-ink-900/60">{c.text}</p>
    </div>
  )
}

/** Frise : Commande · Paiement · Livraison */
function Progress({ view }: { view: View }) {
  const paid = !['pending', 'failed'].includes(view)
  const delivered = view === 'delivered'
  const deliveryActive = view === 'preparing' || view === 'whatsapp' || view === 'issue'
  const steps = [
    { label: 'Commande', state: 'done' as const },
    { label: 'Paiement', state: paid ? 'done' : view === 'failed' ? 'error' : 'active' },
    { label: 'Livraison', state: delivered ? 'done' : deliveryActive ? 'active' : 'idle' },
  ] as const

  if (view === 'refunded') return null

  return (
    <ol className="grid grid-cols-3 gap-2 px-6 pb-6 sm:px-8" aria-label="Avancement">
      {steps.map((s) => (
        <li key={s.label}>
          <div className="h-1 overflow-hidden rounded-full bg-ink-900/[0.07]">
            <div
              className={cn(
                'h-full rounded-full transition-all duration-700 ease-out',
                s.state === 'done' && 'w-full bg-brand-500',
                s.state === 'active' && 'w-1/2 animate-pulse bg-ink-900/40',
                s.state === 'error' && 'w-full bg-danger-500',
                s.state === 'idle' && 'w-0'
              )}
            />
          </div>
          <p
            className={cn(
              'mt-2 font-mono text-micro uppercase',
              s.state === 'idle' ? 'text-ink-900/30' : s.state === 'error' ? 'text-danger-700' : 'text-ink-900/60'
            )}
          >
            {s.label}
          </p>
        </li>
      ))}
    </ol>
  )
}

function ActionArea({ view, order, support }: { view: View; order: OrderStatus; support: string | null }) {
  // Le bouton d'activation WhatsApp n'apparaît que si le backend a
  // généré le lien (donc après confirmation réelle du paiement).
  if (view === 'whatsapp' && order.whatsapp_link) {
    return (
      <div className="border-t border-ink-900/[0.07] bg-surface-paper px-6 py-5 sm:px-8">
        <a
          href={order.whatsapp_link}
          target="_blank"
          rel="noopener noreferrer"
          className={buttonVariants({ variant: 'whatsapp', size: 'lg', className: 'w-full' })}
        >
          <WhatsAppIcon className="h-5 w-5" />
          Activer mon accès sur WhatsApp
        </a>
      </div>
    )
  }

  if (view === 'delivered') {
    return (
      <div className="flex items-center gap-3 border-t border-ink-900/[0.07] bg-surface-paper px-6 py-4 text-[13px] text-ink-900/60 sm:px-8">
        <Mail className="h-4 w-4 shrink-0 text-ink-900/40" aria-hidden />
        Rien reçu après quelques minutes ? Contactez le support avec votre numéro de commande.
      </div>
    )
  }

  if ((view === 'issue' || view === 'refunded') && support) {
    return (
      <div className="border-t border-ink-900/[0.07] bg-surface-paper px-6 py-5 sm:px-8">
        <a href={support} target="_blank" rel="noopener noreferrer" className={buttonVariants({ variant: 'outline', size: 'lg', className: 'w-full' })}>
          <WhatsAppIcon className="h-4 w-4 text-whatsapp-dark" />
          Contacter le support
        </a>
      </div>
    )
  }

  if (view === 'failed') {
    return (
      <div className="border-t border-ink-900/[0.07] bg-surface-paper px-6 py-5 sm:px-8">
        <Link href="/offres" className={buttonVariants({ size: 'lg', className: 'w-full' })}>
          Choisir à nouveau une offre
        </Link>
      </div>
    )
  }

  return null
}

function CopyButton({ value }: { value: string }) {
  const [copied, setCopied] = useState(false)
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(value)
          setCopied(true)
          setTimeout(() => setCopied(false), 1800)
        } catch {
          /* presse-papiers indisponible */
        }
      }}
      className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg border border-ink-900/10 px-3 text-xs font-medium text-ink-900/70 transition-colors hover:border-ink-900/25 hover:text-ink-900"
      aria-label="Copier le numéro de commande"
    >
      {copied ? <Check className="h-3.5 w-3.5 text-brand-600" /> : <Copy className="h-3.5 w-3.5" />}
      {copied ? 'Copié' : 'Copier'}
    </button>
  )
}
