import { clsx, type ClassValue } from 'clsx'
import { extendTailwindMerge } from 'tailwind-merge'

// Tailles de police personnalisées (tailwind.config.ts) : sans cette
// déclaration, tailwind-merge les confond avec des couleurs de texte.
const twMerge = extendTailwindMerge({
  extend: { classGroups: { 'font-size': [{ text: ['display', 'title', 'heading', 'micro'] }] } },
})

/** Combine class names intelligently (clsx + tailwind-merge) */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/** Format an integer FCFA amount with thousands separators */
export function formatPrice(amount: number): string {
  return new Intl.NumberFormat('fr-FR').format(amount) + ' FCFA'
}

/** Montant seul, sans devise (pour composer prix + devise avec des styles distincts) */
export function formatAmount(amount: number): string {
  return new Intl.NumberFormat('fr-FR').format(amount)
}

/** Pourcentage de réduction entre prix barré et prix actuel (null si aucune) */
export function discountPercent(price: number, compareAt: number | null | undefined): number | null {
  if (!compareAt || compareAt <= price || compareAt <= 0) return null
  return Math.round(((compareAt - price) / compareAt) * 100)
}

/** Generate a short, human-friendly order reference, e.g. AYE-7F3K2Q */
export function generateOrderNumber(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789' // sans caractères ambigus
  let code = ''
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)]
  }
  return `AYE-${code}`
}

/** Basic slugify helper for admin product creation */
export function slugify(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '')
}

export function formatDate(date: string | Date): string {
  return new Intl.DateTimeFormat('fr-FR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(date))
}
