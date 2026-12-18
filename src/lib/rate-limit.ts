/**
 * Rate limiting basique en mémoire (par IP + route) pour protéger les
 * routes publiques contre le spam (ex: création de commandes en boucle).
 *
 * Limite : fonctionne par instance serverless. Pour une protection robuste
 * en production multi-instance, remplacer par Upstash Redis ou
 * équivalent. Suffisant comme première ligne de défense pour ce projet.
 */

interface Bucket {
  count: number
  resetAt: number
}

const buckets = new Map<string, Bucket>()

const MAX_REQUESTS = Number(process.env.RATE_LIMIT_MAX_REQUESTS || 10)
const WINDOW_MS = Number(process.env.RATE_LIMIT_WINDOW_MS || 60_000)

export function rateLimit(identifier: string): { allowed: boolean; remaining: number } {
  const now = Date.now()
  const bucket = buckets.get(identifier)

  if (!bucket || now > bucket.resetAt) {
    buckets.set(identifier, { count: 1, resetAt: now + WINDOW_MS })
    return { allowed: true, remaining: MAX_REQUESTS - 1 }
  }

  if (bucket.count >= MAX_REQUESTS) {
    return { allowed: false, remaining: 0 }
  }

  bucket.count += 1
  return { allowed: true, remaining: MAX_REQUESTS - bucket.count }
}

/** Récupère une IP exploitable depuis les headers Next.js (proxy Vercel inclus). */
export function getClientIp(request: Request): string {
  const forwardedFor = request.headers.get('x-forwarded-for')
  if (forwardedFor) return forwardedFor.split(',')[0].trim()
  return request.headers.get('x-real-ip') || 'unknown'
}
