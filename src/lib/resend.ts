import { Resend } from 'resend'

let resendClient: Resend | null = null

/** Lazy singleton — évite d'instancier Resend si la clé n'est pas configurée en dev. */
export function getResendClient(): Resend {
  if (!resendClient) {
    const apiKey = process.env.RESEND_API_KEY
    if (!apiKey) {
      throw new Error('RESEND_API_KEY manquant dans les variables d\'environnement')
    }
    resendClient = new Resend(apiKey)
  }
  return resendClient
}

export const FROM_EMAIL = process.env.RESEND_FROM_EMAIL || 'AyeStream <onboarding@resend.dev>'
