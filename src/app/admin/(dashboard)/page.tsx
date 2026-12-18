import Link from 'next/link'
import { Wallet, ShoppingCart, Hourglass, CheckCircle2, ArrowRight, AlertTriangle, KeyRound, Inbox } from 'lucide-react'
import { createAdminClient } from '@/lib/supabase/admin'
import { StatCard } from '@/components/admin/StatCard'
import { PageHeader } from '@/components/admin/PageHeader'
import { PaymentBadge, FulfillmentBadge, needsAction } from '@/components/admin/StatusBadges'
import { Card, CardHeader } from '@/components/ui/Card'
import { EmptyState } from '@/components/ui/EmptyState'
import { formatPrice, formatDate, cn } from '@/lib/utils'
import type { FulfillmentStatus, PaymentStatus } from '@/types'

export const metadata = { title: 'Tableau de bord' }

type OrderRow = {
  id: string
  order_number: string
  product_title: string
  customer_email: string
  product_price: number
  payment_status: PaymentStatus
  fulfillment_status: FulfillmentStatus
  created_at: string
}

const LOW_STOCK = 2

async function getDashboardData() {
  const supabase = createAdminClient()

  const [{ data: orders }, { data: accounts }, { data: products }] = await Promise.all([
    supabase
      .from('orders')
      .select('id, order_number, product_title, customer_email, product_price, payment_status, fulfillment_status, created_at')
      .order('created_at', { ascending: false }),
    supabase.from('accounts').select('product_id, available'),
    supabase.from('products').select('id, title, type, active').order('sort_order', { ascending: true }),
  ])

  const all = (orders as OrderRow[]) || []
  const paid = all.filter((o) => o.payment_status === 'paid')
  const since30 = Date.now() - 30 * 24 * 3600 * 1000

  const stock = (products || [])
    .filter((p) => p.type === 'automatic' && p.active)
    .map((p) => ({
      id: p.id as string,
      title: p.title as string,
      available: (accounts || []).filter((a) => a.product_id === p.id && a.available).length,
    }))
    .sort((a, b) => a.available - b.available)

  return {
    totalRevenue: paid.reduce((s, o) => s + (o.product_price || 0), 0),
    revenue30: paid.filter((o) => new Date(o.created_at).getTime() >= since30).reduce((s, o) => s + o.product_price, 0),
    totalOrders: all.length,
    pendingPayment: all.filter((o) => o.payment_status === 'pending').length,
    completed: paid.filter((o) => o.fulfillment_status === 'delivered' || o.fulfillment_status === 'whatsapp_sent').length,
    toHandle: all.filter(needsAction),
    recent: all.slice(0, 6),
    stock,
  }
}

export default async function AdminDashboardPage() {
  const d = await getDashboardData()
  const lowStock = d.stock.filter((s) => s.available <= LOW_STOCK)

  return (
    <div className="space-y-8">
      <PageHeader title="Tableau de bord" description="Ce qui se passe sur AyeStream, et ce qui demande votre attention." />

      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard
          label="Chiffre d'affaires"
          value={formatPrice(d.totalRevenue)}
          icon={Wallet}
          hint={`${formatPrice(d.revenue30)} sur 30 jours`}
          href="/admin/stats"
        />
        <StatCard label="Commandes" value={String(d.totalOrders)} icon={ShoppingCart} hint="Tous statuts confondus" href="/admin/commandes" />
        <StatCard
          label="Paiement en attente"
          value={String(d.pendingPayment)}
          icon={Hourglass}
          hint="Non confirmées par FedaPay"
          href="/admin/commandes?statut=pending"
        />
        <StatCard
          label="Commandes terminées"
          value={String(d.completed)}
          icon={CheckCircle2}
          tone="positive"
          hint="Livrées ou redirigées WhatsApp"
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        {/* À traiter */}
        <Card className="overflow-hidden">
          <CardHeader
            title={
              <span className="flex items-center gap-2">
                À traiter
                {d.toHandle.length > 0 && (
                  <span className="rounded-md bg-warn-50 px-1.5 py-0.5 text-xs font-semibold tabular text-warn-700">{d.toHandle.length}</span>
                )}
              </span>
            }
            description="Commandes payées dont la livraison attend une action."
            action={
              d.toHandle.length > 0 ? (
                <Link href="/admin/commandes?vue=a-traiter" className="text-[13px] font-medium text-ink-900/60 hover:text-ink-900">
                  Tout voir
                </Link>
              ) : undefined
            }
          />
          {d.toHandle.length === 0 ? (
            <EmptyState icon={Inbox} title="Rien à traiter" description="Toutes les commandes payées ont été livrées." className="py-10" />
          ) : (
            <ul className="divide-y divide-ink-900/[0.06]">
              {d.toHandle.slice(0, 5).map((o) => (
                <li key={o.id}>
                  <Link
                    href={`/admin/commandes?q=${encodeURIComponent(o.order_number)}`}
                    className="flex items-center gap-3 px-5 py-3.5 transition-colors hover:bg-surface-paper"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-ink-900">{o.product_title}</p>
                      <p className="truncate text-xs text-ink-900/45">
                        <span className="font-mono">{o.order_number}</span> · {o.customer_email}
                      </p>
                    </div>
                    <FulfillmentBadge status={o.fulfillment_status} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>

        {/* Stock */}
        <Card className="overflow-hidden">
          <CardHeader
            title="Stock de comptes"
            description="Produits à livraison automatique."
            action={
              <Link href="/admin/comptes" className="text-[13px] font-medium text-ink-900/60 hover:text-ink-900">
                Gérer
              </Link>
            }
          />
          {d.stock.length === 0 ? (
            <EmptyState icon={KeyRound} title="Aucun produit automatique actif" className="py-10" />
          ) : (
            <>
              {lowStock.length > 0 && (
                <p className="flex items-center gap-2 border-b border-warn-500/15 bg-warn-50 px-5 py-2.5 text-[13px] text-warn-700">
                  <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                  {lowStock.length} produit{lowStock.length > 1 ? 's' : ''} en stock bas (≤ {LOW_STOCK})
                </p>
              )}
              <ul className="divide-y divide-ink-900/[0.06]">
                {d.stock.slice(0, 6).map((s) => (
                  <li key={s.id} className="flex items-center gap-3 px-5 py-3">
                    <span className="min-w-0 flex-1 truncate text-sm text-ink-900">{s.title}</span>
                    <span
                      className={cn(
                        'text-sm font-medium tabular',
                        s.available === 0 ? 'text-danger-700' : s.available <= LOW_STOCK ? 'text-warn-700' : 'text-ink-900/70'
                      )}
                    >
                      {s.available}
                    </span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </Card>
      </div>

      {/* Commandes récentes */}
      <Card className="overflow-hidden">
        <CardHeader
          title="Commandes récentes"
          action={
            <Link href="/admin/commandes" className="inline-flex items-center gap-1 text-[13px] font-medium text-ink-900/60 hover:text-ink-900">
              Toutes les commandes <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          }
        />
        {d.recent.length === 0 ? (
          <EmptyState icon={ShoppingCart} title="Aucune commande pour le moment" className="py-12" />
        ) : (
          <>
            <table className="hidden w-full text-left text-sm md:table">
              <thead className="border-b border-ink-900/[0.06] text-xs text-ink-900/45">
                <tr>
                  <th className="px-5 py-2.5 font-medium">Commande</th>
                  <th className="px-5 py-2.5 font-medium">Produit</th>
                  <th className="px-5 py-2.5 font-medium">Montant</th>
                  <th className="px-5 py-2.5 font-medium">Paiement</th>
                  <th className="px-5 py-2.5 text-right font-medium">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink-900/[0.06]">
                {d.recent.map((o) => (
                  <tr key={o.id} className="hover:bg-surface-paper">
                    <td className="px-5 py-3 font-mono text-[13px] text-ink-900">{o.order_number}</td>
                    <td className="max-w-[16rem] truncate px-5 py-3 text-ink-900/75">{o.product_title}</td>
                    <td className="px-5 py-3 tabular text-ink-900">{formatPrice(o.product_price)}</td>
                    <td className="px-5 py-3">
                      <PaymentBadge status={o.payment_status} />
                    </td>
                    <td className="whitespace-nowrap px-5 py-3 text-right text-ink-900/45">{formatDate(o.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <ul className="divide-y divide-ink-900/[0.06] md:hidden">
              {d.recent.map((o) => (
                <li key={o.id} className="flex items-start justify-between gap-3 px-5 py-3.5">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-ink-900">{o.product_title}</p>
                    <p className="mt-0.5 text-xs text-ink-900/45">
                      <span className="font-mono">{o.order_number}</span> · {formatDate(o.created_at)}
                    </p>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-1.5">
                    <span className="text-sm tabular text-ink-900">{formatPrice(o.product_price)}</span>
                    <PaymentBadge status={o.payment_status} />
                  </div>
                </li>
              ))}
            </ul>
          </>
        )}
      </Card>
    </div>
  )
}
