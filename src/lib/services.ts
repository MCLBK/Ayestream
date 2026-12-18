import type { Product, ProductCategory } from '@/types'

/**
 * Identité visuelle de chaque service, utilisée pour les "covers"
 * typographiques des produits lorsqu'aucune image n'est fournie (ou
 * qu'elle ne se charge pas). Aucun logo tiers n'est reproduit : seules
 * une teinte de fond profonde et une couleur d'accent évoquent l'univers
 * de chaque service, le nom étant composé dans la typographie AyeStream.
 */
export interface ServiceTone {
  /** Nom court affiché en grand sur la cover */
  mark: string
  /** Fond profond */
  bg: string
  /** Accent (trait, point) */
  accent: string
}

const TONES: { match: RegExp; tone: ServiceTone }[] = [
  { match: /netflix/i, tone: { mark: 'Netflix', bg: '#1A0A0B', accent: '#E50914' } },
  { match: /disney/i, tone: { mark: 'Disney+', bg: '#0A1433', accent: '#4F7BFF' } },
  { match: /prime/i, tone: { mark: 'Prime Video', bg: '#08171F', accent: '#1FA6DC' } },
  { match: /crunchy/i, tone: { mark: 'Crunchyroll', bg: '#1F1009', accent: '#F47521' } },
  { match: /paramount/i, tone: { mark: 'Paramount+', bg: '#08112B', accent: '#3E7BFA' } },
  { match: /spotify/i, tone: { mark: 'Spotify', bg: '#08170D', accent: '#1ED760' } },
  { match: /pack[- ]apple|icloud|apple[- ]tv/i, tone: { mark: 'Pack Apple', bg: '#141416', accent: '#E8E8ED' } },
  { match: /apple/i, tone: { mark: 'Apple Music', bg: '#1F070C', accent: '#FA2D48' } },
  { match: /snap/i, tone: { mark: 'Snapchat+', bg: '#1A1803', accent: '#FFFC00' } },
  { match: /chatgpt|openai|gpt/i, tone: { mark: 'ChatGPT', bg: '#0A1713', accent: '#10A37F' } },
  { match: /claude/i, tone: { mark: 'Claude', bg: '#1C120D', accent: '#D97757' } },
  { match: /grok/i, tone: { mark: 'Grok', bg: '#0E0E0E', accent: '#D4D4D4' } },
  { match: /youtube/i, tone: { mark: 'YouTube', bg: '#1A0909', accent: '#FF3B30' } },
  { match: /canva/i, tone: { mark: 'Canva', bg: '#0B1430', accent: '#7D5CFF' } },
]

const CATEGORY_FALLBACK: Record<ProductCategory, Omit<ServiceTone, 'mark'>> = {
  streaming: { bg: '#121212', accent: '#E8E8E8' },
  musique: { bg: '#101410', accent: '#9FE870' },
  ia: { bg: '#0F1112', accent: '#C9D1D9' },
  autre: { bg: '#141414', accent: '#BDBDBD' },
}

export function getServiceTone(product: Pick<Product, 'title' | 'slug' | 'category'>): ServiceTone {
  const haystack = `${product.slug} ${product.title}`
  const found = TONES.find((t) => t.match.test(haystack))
  if (found) return found.tone
  return { mark: product.title, ...CATEGORY_FALLBACK[product.category] }
}

/** Descriptif éditorial des trois univers — utilisé sur l'accueil et le catalogue */
export const UNIVERSES: {
  value: Exclude<ProductCategory, 'autre'>
  label: string
  line: string
}[] = [
  { value: 'streaming', label: 'Streaming', line: 'Films, séries et anime en haute définition.' },
  { value: 'musique', label: 'Musique', line: 'Écoute sans publicité, hors ligne, en illimité.' },
  { value: 'ia', label: 'Intelligence artificielle', line: 'Les assistants les plus avancés, en version payante.' },
]
