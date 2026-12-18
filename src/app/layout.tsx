import type { Metadata, Viewport } from 'next'
import { Sora, Inter, JetBrains_Mono } from 'next/font/google'
import './globals.css'
import { Header, CheckoutHeader } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import { BrandTheme } from '@/components/layout/BrandTheme'
import { SiteChrome } from '@/components/layout/SiteChrome'
import { AnnouncementBar } from '@/components/layout/AnnouncementBar'
import { getSettings } from '@/lib/get-settings'
import { SITE_URL, SITE_NAME } from '@/lib/constants'
import { isUsableImageSrc } from '@/lib/images'

const sora = Sora({ subsets: ['latin'], variable: '--font-display', display: 'swap' })
const inter = Inter({ subsets: ['latin'], variable: '--font-body', display: 'swap' })
const mono = JetBrains_Mono({ subsets: ['latin'], variable: '--font-mono', display: 'swap' })

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettings()
  const siteName = settings?.site_name || SITE_NAME
  const favicon = settings?.favicon_url
  // Image de partage : la bannière définie dans l'admin, sinon l'image générée /og.
  const shareImage = isUsableImageSrc(settings?.banner_url)
    ? { url: settings!.banner_url!.trim(), alt: siteName }
    : { url: '/og', width: 1200, height: 630, alt: siteName }

  return {
    metadataBase: new URL(SITE_URL),
    title: {
      default: `${siteName} — Streaming, IA et services numériques premium`,
      template: `%s — ${siteName}`,
    },
    description:
      "AyeStream est la plateforme d'accès premium pour Netflix, Disney+, Prime Video, Spotify, ChatGPT, Claude IA et plus encore. Livraison automatique instantanée ou activation accompagnée par WhatsApp.",
    keywords: [
      'AyeStream', 'streaming', 'Netflix', 'Disney+', 'abonnement IA', 'ChatGPT Plus', 'Spotify Premium', 'Bénin',
    ],
    openGraph: {
      type: 'website',
      locale: 'fr_FR',
      url: SITE_URL,
      siteName,
      title: `${siteName} — Streaming, IA et services numériques premium`,
      description:
        "Accès premium streaming et intelligence artificielle, livraison automatique instantanée ou activation accompagnée par WhatsApp.",
      images: [shareImage],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${siteName} — Streaming, IA et services numériques premium`,
      description: 'Accès premium streaming et intelligence artificielle, livraison instantanée.',
      images: [shareImage.url],
    },
    icons: {
      // Le favicon configuré dans l'admin (branding dynamique) prend le pas
      // sur les icônes par défaut du projet.
      icon: favicon
        ? [{ url: favicon, sizes: 'any' }]
        : [
            { url: '/favicon.ico', sizes: 'any' },
            { url: '/branding/ayestream-icon-192.png', type: 'image/png', sizes: '192x192' },
            { url: '/branding/ayestream-icon-512.png', type: 'image/png', sizes: '512x512' },
          ],
      apple: favicon || '/branding/ayestream-icon-180.png',
    },
    robots: { index: true, follow: true },
  }
}

export const viewport: Viewport = {
  themeColor: '#FAFAF8',
  width: 'device-width',
  initialScale: 1,
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const settings = await getSettings()

  return (
    <html lang="fr" className={`${sora.variable} ${inter.variable} ${mono.variable}`}>
      <body className="font-body">
        <BrandTheme settings={settings} />
        <SiteChrome
          announcement={<AnnouncementBar text={settings?.banner_text} />}
          header={<Header settings={settings} />}
          checkoutHeader={<CheckoutHeader settings={settings} />}
          footer={<Footer settings={settings} />}
        >
          {children}
        </SiteChrome>
      </body>
    </html>
  )
}
