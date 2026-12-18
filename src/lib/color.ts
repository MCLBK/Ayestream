/**
 * Utilitaires couleur (sans dépendance) utilisés pour dériver la palette
 * complète du site à partir des deux couleurs configurées dans l'admin.
 */

type RGB = [number, number, number]

const HEX = /^#?([0-9a-f]{6})$/i

export function isHexColor(value: string): boolean {
  return HEX.test(value.trim())
}

export function hexToRgb(hex: string): RGB | null {
  const match = HEX.exec(hex.trim())
  if (!match) return null
  const n = parseInt(match[1], 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

/** Mélange linéaire de deux couleurs : amount = 0 -> a, 1 -> b */
export function mix(a: RGB, b: RGB, amount: number): RGB {
  return [0, 1, 2].map((i) => Math.round(a[i] + (b[i] - a[i]) * amount)) as RGB
}

/** Luminance relative WCAG */
export function luminance([r, g, b]: RGB): number {
  const [R, G, B] = [r, g, b].map((v) => {
    const c = v / 255
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)
  })
  return 0.2126 * R + 0.7152 * G + 0.0722 * B
}

export function contrastRatio(a: RGB, b: RGB): number {
  const [l1, l2] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (l1 + 0.05) / (l2 + 0.05)
}

export const channels = (c: RGB) => c.join(' ')

const WHITE: RGB = [255, 255, 255]
const BLACK: RGB = [0, 0, 0]

/**
 * Construit le bloc de variables CSS du thème. Toute valeur invalide
 * retombe sur la charte par défaut (#39D10A / #1A1A1A).
 */
export function buildThemeCss(primaryHex?: string | null, secondaryHex?: string | null): string {
  const brand = hexToRgb(primaryHex || '') || ([57, 209, 10] as RGB)
  const ink = hexToRgb(secondaryHex || '') || ([26, 26, 26] as RGB)

  // Texte posé sur la couleur de marque : encre foncée ou blanc selon le contraste
  const darkFg = mix(ink, BLACK, 0.35)
  const brandFg = contrastRatio(brand, darkFg) >= contrastRatio(brand, WHITE) ? darkFg : WHITE

  const vars: Record<string, RGB> = {
    '--brand-50': mix(brand, WHITE, 0.9),
    '--brand-100': mix(brand, WHITE, 0.8),
    '--brand-300': mix(brand, WHITE, 0.4),
    '--brand-500': brand,
    '--brand-600': mix(brand, BLACK, 0.18),
    '--brand-700': mix(brand, BLACK, 0.45),
    '--brand-fg': brandFg,
    '--ink-950': mix(ink, BLACK, 0.6),
    '--ink-900': mix(ink, BLACK, 0.35),
    '--ink-800': ink,
    '--ink-700': mix(ink, WHITE, 0.08),
    '--ink-600': mix(ink, WHITE, 0.2),
  }

  return `:root{${Object.entries(vars)
    .map(([k, v]) => `${k}:${channels(v)};`)
    .join('')}}`
}
