import { Wallet, ShoppingCart, TrendingUp, KeyRound, BarChart3 } from 'lucide-react'
import { createAdminClient } from '@/lib/supabase/admin'
import { StatCard } from '@/components/admin/StatCard'
import { PageHeader } from '@/components/admin/PageHeader'
import { Card, CardHeader } from '@/components/ui/Card'
import { EmptyState } from '@/components/ui/EmptyState'
import { formatPrice, formatAmount, cn } from '@/lib/utils'
import { CATEGORY_LABELS } from '@/lib/constants'

export const metadata = { title: 'Statistiques' }

const DAYS = 14

export default async function AdminStatsPage() {
  const supabase = createAdminClient()

  const [{ data: paidOrders }, { count: totalOrders }, { count: availableAccounts }, { data: products }] = await Promise.all([
    supabase.from('orders').select('product_price, product_id, created_at').eq('payment_status', 'paid'),
    supabase.from('orders').select('*', { count: 'exact', head: true }),
    supabase.from('accounts').select('*', { count: 'exact', head: true }).eq('available', true),
    supabase.from('products').select('id, title, category'),
  ])

  const orders = paidOrders || []
  const totalRevenue = orders.reduce((sum, o) => sum + (o.product_price || 0), 0)
  const avgOrderValue = orders.length > 0 ? Math.round(totalRevenue / orders.length) : 0
  const conversion = totalOrders ? Math.round((orders.length / totalOrders) * 100) : 0

  // Revenu par catégorie
  const productMap = new Map((products || []).map((p) => [p.id, p]))
  const revenueByCategory: Record<string, number> = {}
  const byProduct = new Map<string, { title: string; revenue: number; count: number }>()
  for (const order of orders) {
    const product = productMap.get(order.product_id)
    const category = product?.category || 'autre'
    revenueByCategory[category] = (revenueByCategory[category] || 0) + order.product_price
    const key = order.product_id
    const entry = byProduct.get(key) || { title: product?.title || 'Produit supprimé', revenue: 0, count: 0 }
    entry.revenue += order.product_price
    entry.count += 1
    byProduct.set(key, entry)
  }
  const categories = Object.entries(revenueByCategory).sort((a, b) => b[1] - a[1])
  const maxCategoryRevenue = Math.max(1, ...categories.map(([, v]) => v))
  const topProducts = Array.from(byProduct.values())
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 5)

  // Revenu des N derniers jours
  const days = Array.from({ length: DAYS }).map((_, i) => {
    const date = new Date()
    date.setDate(date.getDate() - (DAYS - 1 - i))
    return date
  })
  const revenueByDay = days.map((date) => {
    const dayStr = date.toISOString().slice(0, 10)
    const dayOrders = orders.filter((o) => o.created_at.slice(0, 10) === dayStr)
    return {
      key: dayStr,
      weekday: date.toLocaleDateString('fr-FR', { weekday: 'narrow' }),
      label: date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }),
      revenue: dayOrders.reduce((sum, o) => sum + o.product_price, 0),
      count: dayOrders.length,
    }
  })
  const maxDayRevenue = Math.max(1, ...revenueByDay.map((d) => d.revenue))
  const periodRevenue = revenueByDay.reduce((s, d) => s + d.revenue, 0)

  return (
    <div className="space-y-8">
      <PageHeader title="Statistiques" description="Ventes confirmées par FedaPay (commandes payées uniquement)." />

      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard label="Chiffre d'affaires" value={formatPrice(totalRevenue)} icon={Wallet} />
        <StatCard label="Commandes payées" value={String(orders.length)} icon={ShoppingCart} hint={`sur ${totalOrders || 0} créées`} />
        <StatCard label="Panier moyen" value={formatPrice(avgOrderValue)} icon={TrendingUp} />
        <StatCard
          label="Comptes en stock"
          value={String(availableAccounts || 0)}
          icon={KeyRound}
          tone={(availableAccounts || 0) <= 2 ? 'attention' : 'default'}
          href="/admin/comptes"
        />
      </div>

      <Card className="overflow-hidden">
        <CardHeader
          title={`Revenu — ${DAYS} derniers jours`}
          description={`${formatPrice(periodRevenue)} sur la période`}
        />
        <div className="px-5 pb-5 pt-6">
          <div className="flex h-56 items-end gap-1.5 sm:gap-2.5">
            {revenueByDay.map((day, i) => {
              const pct = (day.revenue / maxDayRevenue) * 100
              const today = i === revenueByDay.length - 1
              return (
                <div key={day.key} className="group flex h-full flex-1 flex-col items-center justify-end gap-2">
                  <div className="relative flex w-full flex-1 items-end">
                    <div
                      className={cn(
                        'w-full rounded-t-md transition-colors',
                        day.revenue === 0 ? 'bg-ink-900/[0.06]' : today ? 'bg-brand-500' : 'bg-ink-900 group-hover:bg-ink-700'
                      )}
                      style={{ height: day.revenue === 0 ? '3px' : `${Math.max(4, pct)}%` }}
                      title={`${day.label} : ${formatPrice(day.revenue)} (${day.count} commande${day.count > 1 ? 's' : ''})`}
                    />
                    {day.revenue > 0 && (
                      <span className="pointer-events-none absolute -top-7 left-1/2 hidden -translate-x-1/2 whitespace-nowrap rounded-md bg-ink-900 px-2 py-1 text-[11px] tabular text-white group-hover:block">
                        {formatAmount(day.revenue)}
                      </span>
                    )}
                  </div>
                  <span className={cn('font-mono text-[10px] uppercase', today ? 'text-ink-900' : 'text-ink-900/40')}>
                    {day.weekday}
                  </span>
                </div>
              )
            })}
          </div>
          <div className="mt-2 flex justify-between font-mono text-[10px] uppercase text-ink-900/35">
            <span>{revenueByDay[0].label}</span>
            <span>Aujourd&apos;hui</span>
          </div>
        </div>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="overflow-hidden">
          <CardHeader title="Revenu par catégorie" />
          {categories.length === 0 ? (
            <EmptyState icon={BarChart3} title="Pas encore de ventes confirmées" className="py-10" />
          ) : (
            <ul className="space-y-5 p-5">
              {categories.map(([category, revenue]) => (
                <li key={category}>
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium text-ink-900">{CATEGORY_LABELS[category] || category}</span>
                    <span className="tabular text-ink-900/60">
                      {formatPrice(revenue)}
                      <span className="ml-2 font-mono text-[11px] text-ink-900/35">{Math.round((revenue / totalRevenue) * 100)}%</span>
                    </span>
                  </div>
                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-ink-900/[0.06]">
                    <div className="h-full rounded-full bg-ink-900" style={{ width: `${(revenue / maxCategoryRevenue) * 100}%` }} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card className="overflow-hidden">
          <CardHeader title="Meilleures ventes" description="Par chiffre d'affaires" />
          {topProducts.length === 0 ? (
            <EmptyState icon={TrendingUp} title="Pas encore de ventes confirmées" className="py-10" />
          ) : (
            <ol className="divide-y divide-ink-900/[0.06]">
              {topProducts.map((p, i) => (
                <li key={p.title + i} className="flex items-center gap-4 px-5 py-3">
                  <span className="w-5 font-mono text-[11px] text-ink-900/35">0{i + 1}</span>
                  <span className="min-w-0 flex-1 truncate text-sm text-ink-900">{p.title}</span>
                  <span className="text-xs text-ink-900/45">{p.count} vente{p.count > 1 ? 's' : ''}</span>
                  <span className="w-28 text-right text-sm tabular text-ink-900">{formatPrice(p.revenue)}</span>
                </li>
              ))}
            </ol>
          )}
        </Card>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        {[
          ['Commandes créées', String(totalOrders || 0)],
          ['Taux de conversion (payées / créées)', `${conversion}%`],
          ['Catégories ayant vendu', String(categories.length)],
        ].map(([k, v]) => (
          <div key={k} className="rounded-2xl border border-ink-900/[0.07] bg-white px-5 py-4 shadow-xs">
            <p className="text-[13px] text-ink-900/50">{k}</p>
            <p className="mt-1.5 font-display text-xl font-semibold tabular text-ink-900">{v}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
