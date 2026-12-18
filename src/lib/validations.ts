import { z } from 'zod'

/** Validation du formulaire checkout côté client ET serveur */
export const checkoutSchema = z.object({
  productId: z.string().uuid(),
  customerEmail: z.string().trim().email('Adresse email invalide').max(255),
  customerPhone: z
    .string()
    .trim()
    .min(8, 'Numéro de téléphone invalide')
    .max(20)
    .optional()
    .or(z.literal('')),
  activationEmail: z
    .string()
    .trim()
    .email('Adresse email d\'activation invalide')
    .max(255)
    .optional()
    .or(z.literal('')),
})

export type CheckoutInput = z.infer<typeof checkoutSchema>

/** Validation création/édition produit (admin) */
export const productSchema = z.object({
  title: z.string().trim().min(2).max(120),
  slug: z.string().trim().min(2).max(120).regex(/^[a-z0-9-]+$/, 'Slug invalide (minuscules, chiffres, tirets)'),
  category: z.enum(['streaming', 'ia', 'musique', 'autre']),
  type: z.enum(['automatic', 'manual']),
  price: z.number().int().nonnegative(),
  compareAtPrice: z.number().int().nonnegative().optional().nullable(),
  image: z.string().trim().max(500).optional().or(z.literal('')),
  description: z.string().trim().max(2000),
  features: z.array(z.string().trim().max(200)).max(20),
  durationLabel: z.string().trim().max(50).optional(),
  active: z.boolean(),
})

/** Validation ajout de compte automatique (admin) */
export const accountSchema = z.object({
  productId: z.string().uuid(),
  service: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(255),
  password: z.string().trim().min(1).max(255),
  profileInfo: z.string().trim().max(255).optional().or(z.literal('')),
})

/** Validation des paramètres de branding (admin) */
export const settingsSchema = z.object({
  siteName: z.string().trim().min(1).max(120),
  primaryColor: z.string().trim().regex(/^#[0-9A-Fa-f]{6}$/, 'Couleur hexadécimale invalide'),
  secondaryColor: z.string().trim().regex(/^#[0-9A-Fa-f]{6}$/, 'Couleur hexadécimale invalide'),
  logoUrl: z.string().trim().max(500).optional().or(z.literal('')),
  faviconUrl: z.string().trim().max(500).optional().or(z.literal('')),
  bannerUrl: z.string().trim().max(500).optional().or(z.literal('')),
  bannerText: z.string().trim().max(255).optional().or(z.literal('')),
  whatsappNumber: z.string().trim().max(20).optional().or(z.literal('')),
})
