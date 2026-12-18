import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { createAdminClient } from '@/lib/supabase/admin'
import { getSettings } from '@/lib/get-settings'
import { ConfirmationStatus } from '@/components/confirmation/ConfirmationStatus'

export const metadata: Metadata = { title: 'Suivi de commande', robots: { index: false } }

// Le statut doit toujours être lu en direct (jamais depuis un cache)
export const dynamic = 'force-dynamic'

export default async function ConfirmationPage({
  params,
  searchParams,
}: {
  params: { orderId: string }
  searchParams: { status?: string }
}) {
  const supabase = createAdminClient()
  const [{ data: order }, settings] = await Promise.all([
    supabase
      .from('orders')
      .select(
        'id, order_number, product_title, product_price, product_type, payment_status, fulfillment_status, whatsapp_link, activation_email'
      )
      .eq('id', params.orderId)
      .single(),
    getSettings(),
  ])

  if (!order) notFound()

  // Paramètre ajouté par FedaPay à l'URL de retour. Il ne sert QU'À adapter
  // le message d'attente : il n'est jamais considéré comme une preuve de
  // paiement (seul le webhook serveur fait foi).
  const redirectHint = ['approved', 'declined', 'canceled', 'cancelled'].includes(searchParams.status || '')
    ? (searchParams.status as string)
    : null

  return (
    <div className="mx-auto w-full max-w-xl px-5 pb-20 pt-10 sm:px-8 sm:pt-14">
      <ConfirmationStatus
        initialOrder={order}
        redirectHint={redirectHint}
        supportNumber={settings?.whatsapp_number || process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || null}
      />
    </div>
  )
}
