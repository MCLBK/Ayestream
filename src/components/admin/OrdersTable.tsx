'use client'

import { useMemo, useState } from 'react'
import { Download, Search, X, ShoppingCart, ChevronRight, ExternalLink } from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { buttonVariants } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { EmptyState } from '@/components/ui/EmptyState'
import { PageHeader } from './PageHeader'
import { PaymentBadge, FulfillmentBadge, needsAction } from './StatusBadges'
import { formatPrice, formatDate, cn } from '@/lib/utils'
import type { Order, PaymentStatus } from '@/types'

type Tab = 'all' | 'a-traiter' | PaymentStatus

const TABS: { value: Tab; label: string }[] = [
  { value: 'all', label: 'Toutes' },
  { value: 'a-traiter', label: 'À traiter' },
  { value: 'paid', label: 'Payées' },
  { value: 'pending', label: 'En attente' },
  { value: 'failed', label: 'Échouées' },
  { value: 'cancelled', label: 'Annulées' },
  { value: 'refunded', label: 'Remboursées' },
]

export function OrdersTable({
  orders,
  initialQuery = '',
  initialTab = 'all',
}: {
  orders: Order[]
  initialQuery?: string
  initialTab?: string
}) {
  const [search, setSearch] = useState(initialQuery)
  const [tab, setTab] = useState<Tab>(TABS.some((t) => t.value === initialTab) ? (initialTab as Tab) : 'all')
  const [selected, setSelected] = useState<Order | null>(null)

  const counts = useMemo(() => {
    const c: Record<string, number> = { all: orders.length, 'a-traiter': orders.filter(needsAction).length }
    for (const o of orders) c[o.payment_status] = (c[o.payment_status] || 0) + 1
    return c
  }, [orders])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return orders.filter((o) => {
      if (tab === 'a-traiter' && !needsAction(o)) return false
      if (tab !== 'all' && tab !== 'a-traiter' && o.payment_status !== tab) return false
      if (!q) return true
      return (
        o.order_number.toLowerCase().includes(q) ||
        o.customer_email.toLowerCase().includes(q) ||
        o.product_title.toLowerCase().includes(q) ||
        (o.activation_email || '').toLowerCase().includes(q) ||
        (o.customer_phone || '').includes(q)
      )
    })
  }, [orders, search, tab])

  // L'API d'export accepte un filtre de statut de paiement
  const csvHref = tab !== 'all' && tab !== 'a-traiter' ? `/api/admin/orders?format=csv&status=${tab}` : '/api/admin/orders?format=csv'

  return (
    <div className="space-y-6">
      <PageHeader
        title="Commandes"
        description={`${orders.length} commande${orders.length > 1 ? 's' : ''} au total`}
        actions={
          <a href={csvHref} className={buttonVariants({ variant: 'outline', size: 'sm' })}>
            <Download className="h-4 w-4" />
            Exporter CSV{tab !== 'all' && tab !== 'a-traiter' ? ' (filtre)' : ''}
          </a>
        }
      />

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div role="tablist" aria-label="Filtrer par statut" className="-mx-1 flex gap-1 overflow-x-auto px-1 no-scrollbar">
          {TABS.filter((t) => t.value === 'all' || t.value === 'a-traiter' || counts[t.value]).map((t) => {
            const active = tab === t.value
            return (
              <button
                key={t.value}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setTab(t.value)}
                className={cn(
                  'flex h-9 shrink-0 items-center gap-1.5 rounded-lg px-3 text-[13px] font-medium transition-colors',
                  active ? 'bg-ink-900 text-white' : 'text-ink-900/60 hover:bg-white hover:text-ink-900'
                )}
              >
                {t.label}
                <span
                  className={cn(
                    'font-mono text-[11px] tabular',
                    active ? 'text-white/55' : t.value === 'a-traiter' && counts[t.value] ? 'text-warn-700' : 'text-ink-900/35'
                  )}
                >
                  {counts[t.value] || 0}
                </span>
              </button>
            )
          })}
        </div>

        <Input
          type="search"
          aria-label="Rechercher une commande"
          placeholder="N° de commande, email, produit, téléphone…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          leading={<Search className="h-4 w-4" />}
          trailing={
            search ? (
              <button type="button" onClick={() => setSearch('')} aria-label="Effacer la recherche" className="text-ink-900/40 hover:text-ink-900">
                <X className="h-4 w-4" />
              </button>
            ) : undefined
          }
          containerClassName="lg:w-80"
          className="h-10 bg-white"
        />
      </div>

      <Card className="overflow-hidden">
        {filtered.length === 0 ? (
          <EmptyState
            icon={ShoppingCart}
            title={orders.length === 0 ? 'Aucune commande pour le moment' : 'Aucun résultat'}
            description={orders.length === 0 ? undefined : 'Modifiez la recherche ou le filtre de statut.'}
          />
        ) : (
          <>
            {/* Desktop */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-ink-900/[0.06] bg-surface-paper text-xs text-ink-900/45">
                  <tr>
                    <th className="px-5 py-3 font-medium">Commande</th>
                    <th className="px-5 py-3 font-medium">Client</th>
                    <th className="px-5 py-3 font-medium">Montant</th>
                    <th className="px-5 py-3 font-medium">Paiement</th>
                    <th className="px-5 py-3 font-medium">Livraison</th>
                    <th className="px-5 py-3 font-medium">Date</th>
                    <th className="w-10 px-3 py-3" aria-label="Détails" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-ink-900/[0.06]">
                  {filtered.map((o) => (
                    <tr
                      key={o.id}
                      onClick={() => setSelected(o)}
                      className={cn('cursor-pointer transition-colors hover:bg-surface-paper', needsAction(o) && 'bg-warn-50/40')}
                    >
                      <td className="px-5 py-3">
                        <p className="font-mono text-[13px] text-ink-900">{o.order_number}</p>
                        <p className="max-w-[14rem] truncate text-xs text-ink-900/50">{o.product_title}</p>
                      </td>
                      <td className="max-w-[16rem] px-5 py-3">
                        <p className="truncate text-ink-900/80">{o.customer_email}</p>
                        {o.activation_email && <p className="truncate text-xs text-ink-900/45">Activation : {o.activation_email}</p>}
                      </td>
                      <td className="whitespace-nowrap px-5 py-3 tabular text-ink-900">{formatPrice(o.product_price)}</td>
                      <td className="px-5 py-3">
                        <PaymentBadge status={o.payment_status} />
                      </td>
                      <td className="px-5 py-3">
                        <FulfillmentBadge status={o.fulfillment_status} />
                      </td>
                      <td className="whitespace-nowrap px-5 py-3 text-ink-900/45">{formatDate(o.created_at)}</td>
                      <td className="px-3 py-3">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation()
                            setSelected(o)
                          }}
                          aria-label={`Détails de la commande ${o.order_number}`}
                          className="flex h-8 w-8 items-center justify-center rounded-lg text-ink-900/40 hover:bg-ink-900/5 hover:text-ink-900"
                        >
                          <ChevronRight className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile */}
            <ul className="divide-y divide-ink-900/[0.06] md:hidden">
              {filtered.map((o) => (
                <li key={o.id}>
                  <button type="button" onClick={() => setSelected(o)} className="w-full px-4 py-4 text-left active:bg-surface-paper">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-ink-900">{o.product_title}</p>
                        <p className="mt-0.5 truncate text-xs text-ink-900/50">{o.customer_email}</p>
                      </div>
                      <span className="shrink-0 text-sm tabular text-ink-900">{formatPrice(o.product_price)}</span>
                    </div>
                    <div className="mt-3 flex flex-wrap items-center gap-1.5">
                      <PaymentBadge status={o.payment_status} />
                      <FulfillmentBadge status={o.fulfillment_status} />
                      <span className="ml-auto font-mono text-[11px] text-ink-900/40">{o.order_number}</span>
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          </>
        )}
      </Card>

      {filtered.length > 0 && (
        <p className="text-xs text-ink-900/45">
          {filtered.length} résultat{filtered.length > 1 ? 's' : ''} affiché{filtered.length > 1 ? 's' : ''}
        </p>
      )}

      <OrderDetails order={selected} onClose={() => setSelected(null)} />
    </div>
  )
}

function OrderDetails({ order, onClose }: { order: Order | null; onClose: () => void }) {
  const rows: [string, React.ReactNode][] = order
    ? [
        ['Produit', order.product_title],
        ['Type', order.product_type === 'automatic' ? 'Livraison automatique (email)' : 'Activation manuelle (WhatsApp)'],
        ['Montant', <span key="m" className="tabular">{formatPrice(order.product_price)}</span>],
        ['Email client', order.customer_email],
        ['Téléphone', order.customer_phone || '—'],
        ...(order.activation_email ? ([['Email à activer', order.activation_email]] as [string, React.ReactNode][]) : []),
        ['Transaction FedaPay', <span key="t" className="font-mono text-[13px]">{order.fedapay_transaction_id || '—'}</span>],
        ['Référence FedaPay', <span key="r" className="font-mono text-[13px]">{order.fedapay_reference || '—'}</span>],
        ['Créée le', formatDate(order.created_at)],
        ['Mise à jour', formatDate(order.updated_at)],
        ...(order.notes ? ([['Notes', order.notes]] as [string, React.ReactNode][]) : []),
      ]
    : []

  return (
    <Modal
      open={!!order}
      onClose={onClose}
      size="md"
      title={order ? <span className="font-mono tracking-wide">{order.order_number}</span> : ''}
      description={order ? 'Détails de la commande' : undefined}
    >
      {order && (
        <div>
          <div className="flex flex-wrap gap-2">
            <PaymentBadge status={order.payment_status} />
            <FulfillmentBadge status={order.fulfillment_status} />
          </div>
          {needsAction(order) && (
            <p className="mt-4 rounded-xl border border-warn-500/25 bg-warn-50 px-4 py-3 text-[13px] text-warn-700">
              {order.fulfillment_status === 'failed'
                ? 'Paiement reçu mais livraison automatique en échec (stock vide ?) : à livrer manuellement.'
                : "Paiement reçu : en attente du message WhatsApp du client pour l'activation."}
            </p>
          )}
          <dl className="mt-5 divide-y divide-ink-900/[0.06] rounded-xl border border-ink-900/[0.07]">
            {rows.map(([k, v]) => (
              <div key={k} className="grid grid-cols-[9rem_1fr] gap-3 px-4 py-2.5 text-sm">
                <dt className="text-ink-900/50">{k}</dt>
                <dd className="min-w-0 break-words text-ink-900">{v}</dd>
              </div>
            ))}
          </dl>
          <a
            href={`/confirmation/${order.id}`}
            target="_blank"
            rel="noopener noreferrer"
            className={buttonVariants({ variant: 'outline', size: 'sm', className: 'mt-5' })}
          >
            <ExternalLink className="h-3.5 w-3.5" />
            Page de suivi client
          </a>
        </div>
      )}
    </Modal>
  )
}
