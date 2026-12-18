/**
 * Intégration FedaPay — API de paiement.
 * Documentation officielle : https://docs.fedapay.com
 *
 * Toutes les requêtes utilisent la clé secrète FEDAPAY_SECRET_KEY,
 * qui ne doit JAMAIS être exposée côté client.
 */

const FEDAPAY_ENV = process.env.FEDAPAY_ENVIRONMENT === 'live' ? 'live' : 'sandbox'

const FEDAPAY_BASE_URL =
  FEDAPAY_ENV === 'live' ? 'https://api.fedapay.com/v1' : 'https://sandbox-api.fedapay.com/v1'

interface CreateTransactionParams {
  amount: number
  description: string
  customerEmail: string
  customerPhone?: string
  orderNumber: string
  callbackUrl: string
}

interface FedaPayTransactionResponse {
  id: number
  reference: string
  status: string
  amount: number
}

/**
 * Crée une transaction FedaPay et retourne l'URL de paiement vers
 * laquelle rediriger le client (FedaPay Checkout hébergé).
 */
export async function createFedaPayTransaction(params: CreateTransactionParams): Promise<{
  transactionId: number
  paymentUrl: string
  reference: string
}> {
  const secretKey = process.env.FEDAPAY_SECRET_KEY
  if (!secretKey) {
    throw new Error('FEDAPAY_SECRET_KEY manquant dans les variables d\'environnement')
  }

  // 1. Création de la transaction
  const createRes = await fetch(`${FEDAPAY_BASE_URL}/transactions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${secretKey}`,
    },
    body: JSON.stringify({
      description: params.description,
      amount: params.amount,
      currency: { iso: 'XOF' },
      callback_url: params.callbackUrl,
      customer: {
        email: params.customerEmail,
        phone_number: params.customerPhone
          ? { number: params.customerPhone, country: 'BJ' }
          : undefined,
      },
      custom_metadata: {
        order_number: params.orderNumber,
      },
    }),
  })

  if (!createRes.ok) {
    const errBody = await createRes.text()
    throw new Error(`FedaPay: échec de création de transaction (${createRes.status}): ${errBody}`)
  }

  const created = await createRes.json()
  const transaction: FedaPayTransactionResponse = created['v1/transaction'] ?? created.transaction ?? created

  // 2. Génération du lien de paiement hébergé (token)
  const tokenRes = await fetch(
    `${FEDAPAY_BASE_URL}/transactions/${transaction.id}/token`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${secretKey}`,
      },
    }
  )

  if (!tokenRes.ok) {
    const errBody = await tokenRes.text()
    throw new Error(`FedaPay: échec de génération du lien de paiement: ${errBody}`)
  }

  const tokenData = await tokenRes.json()
  const paymentUrl: string = tokenData.url ?? tokenData['v1/token']?.url

  return {
    transactionId: transaction.id,
    paymentUrl,
    reference: transaction.reference,
  }
}

/** Récupère le statut réel d'une transaction directement depuis FedaPay (source de vérité). */
export async function getFedaPayTransaction(transactionId: number | string) {
  const secretKey = process.env.FEDAPAY_SECRET_KEY
  if (!secretKey) {
    throw new Error('FEDAPAY_SECRET_KEY manquant dans les variables d\'environnement')
  }

  const res = await fetch(`${FEDAPAY_BASE_URL}/transactions/${transactionId}`, {
    headers: { Authorization: `Bearer ${secretKey}` },
    cache: 'no-store',
  })

  if (!res.ok) {
    throw new Error(`FedaPay: impossible de récupérer la transaction ${transactionId}`)
  }

  const data = await res.json()
  return (data['v1/transaction'] ?? data.transaction ?? data) as FedaPayTransactionResponse
}

/**
 * Vérifie la signature du webhook FedaPay (header "X-FEDAPAY-SIGNATURE")
 * en comparant un HMAC-SHA256 calculé avec FEDAPAY_WEBHOOK_SECRET.
 * Empêche qu'un tiers déclenche de fausses confirmations de paiement.
 */
export async function verifyFedaPaySignature(
  rawBody: string,
  signatureHeader: string | null
): Promise<boolean> {
  const secret = process.env.FEDAPAY_WEBHOOK_SECRET
  if (!secret || !signatureHeader) return false

  const encoder = new TextEncoder()
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  )
  const signatureBuffer = await crypto.subtle.sign('HMAC', key, encoder.encode(rawBody))
  const computedSignature = Array.from(new Uint8Array(signatureBuffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')

  // Le header FedaPay peut contenir plusieurs paires "t=...,s=..." selon
  // la version de l'API. On vérifie la présence de la signature calculée.
  return signatureHeader.includes(computedSignature)
}
