import type { Product, ProductCategory } from '@/types'

/**
 * Identité visuelle de chaque service, utilisée pour les cartes produits
 * lorsqu'aucune image n'est fournie (ou qu'elle ne se charge pas) :
 * fond profond, logo officiel du service dans sa couleur de marque, nom.
 *
 * Logos : public/logos/*.svg (Simple Icons, CC0, et Wikimedia Commons).
 * Ils sont affichés en masque CSS, ce qui permet de les teinter.
 */
export interface ServiceLogo {
  src: string
  /** largeur / hauteur du fichier SVG */
  ratio: number
  /** agrandissement, pour un fichier avec beaucoup de marge autour du logo */
  scale?: number
}

export interface ServiceTone {
  /** Nom du service affiché sur la carte */
  mark: string
  /** Fond profond */
  bg: string
  /** Couleur de marque (logo, trait) */
  accent: string
  /** Logo(s) du service ; plusieurs pour un pack */
  logos?: ServiceLogo[]
  /** Le logo contient déjà le nom : on ne le répète pas en texte */
  wordmark?: boolean
}

const logo = (name: string, ratio = 1, scale = 1): ServiceLogo => ({ src: `/logos/${name}.svg`, ratio, scale })

const TONES: { match: RegExp; tone: ServiceTone }[] = [
  { match: /netflix/i, tone: { mark: 'Netflix', bg: '#141010', accent: '#E50914', logos: [logo('netflix')] } },
  { match: /disney/i, tone: { mark: 'Disney+', bg: '#0A1433', accent: '#FFFFFF', logos: [logo('disney-plus', 1041 / 565, 1.7)], wordmark: true } },
  { match: /prime/i, tone: { mark: 'Prime Video', bg: '#0B1622', accent: '#FFFFFF', logos: [logo('prime-video', 84.6 / 26.6)], wordmark: true } },
  { match: /crunchy/i, tone: { mark: 'Crunchyroll', bg: '#1C120C', accent: '#FF5E00', logos: [logo('crunchyroll')] } },
  { match: /paramount/i, tone: { mark: 'Paramount+', bg: '#06102A', accent: '#FFFFFF', logos: [logo('paramount-plus')] } },
  { match: /spotify/i, tone: { mark: 'Spotify', bg: '#0C140F', accent: '#1ED760', logos: [logo('spotify')] } },
  {
    match: /pack[- ]apple|icloud|apple[- ]tv/i,
    tone: { mark: 'Pack Apple', bg: '#141416', accent: '#F5F5F7', logos: [logo('apple-music'), logo('apple-tv'), logo('icloud')] },
  },
  { match: /apple/i, tone: { mark: 'Apple Music', bg: '#1A0B0F', accent: '#FA243C', logos: [logo('apple-music')] } },
  { match: /snap/i, tone: { mark: 'Snapchat+', bg: '#16150A', accent: '#FFFC00', logos: [logo('snapchat')] } },
  { match: /chatgpt|openai|gpt/i, tone: { mark: 'ChatGPT', bg: '#0E1412', accent: '#FFFFFF', logos: [logo('chatgpt')] } },
  { match: /claude/i, tone: { mark: 'Claude', bg: '#1A130F', accent: '#D97757', logos: [logo('claude')] } },
  { match: /grok/i, tone: { mark: 'Grok', bg: '#0E0E0E', accent: '#FFFFFF', logos: [logo('grok', 88 / 33, 1.15)], wordmark: true } },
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
